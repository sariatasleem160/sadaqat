import os
import re
import json
import joblib
import urllib.parse
import urllib.request
import feedparser
import datetime
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="VerifyMe ML API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)

BASE_DIR          = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH        = os.path.join(BASE_DIR, "model", "fake_news_model.pkl")
ENCODER_PATH      = os.path.join(BASE_DIR, "model", "label_encoder.pkl")
DISTILBERT_PATH   = os.path.join(BASE_DIR, "model", "distilbert")

# ─── Model loading: DistilBERT if available, else TF-IDF + LogReg ─────────────
USE_BERT = False
if os.path.exists(DISTILBERT_PATH):
    try:
        import torch
        from transformers import AutoTokenizer, AutoModelForSequenceClassification
        bert_tokenizer = AutoTokenizer.from_pretrained(DISTILBERT_PATH)
        bert_model     = AutoModelForSequenceClassification.from_pretrained(DISTILBERT_PATH)
        bert_model.eval()
        label_encoder  = joblib.load(ENCODER_PATH)
        id2label       = bert_model.config.id2label
        USE_BERT       = True
        print("DistilBERT model loaded — using transformer inference.")
    except Exception as e:
        print(f"DistilBERT load failed ({e}), falling back to TF-IDF.")

if not USE_BERT:
    try:
        model         = joblib.load(MODEL_PATH)
        label_encoder = joblib.load(ENCODER_PATH)
        print("TF-IDF + LogReg model loaded.")
    except FileNotFoundError:
        raise RuntimeError("No model found. Run training/phae2_model_training.py first.")

# ─── spaCy ────────────────────────────────────────────────────────────────────
try:
    import spacy
    nlp = spacy.load("en_core_web_sm")
    NER_AVAILABLE = True
    print("spaCy loaded — NER + lemmatization enabled.")
except Exception:
    NER_AVAILABLE = False
    print("spaCy not available.")

# ─── Wikipedia API ────────────────────────────────────────────────────────────
try:
    import wikipediaapi
    _wiki = wikipediaapi.Wikipedia(
        user_agent="VerifyMe-FakeNewsDetector/1.0",
        language="en"
    )
    WIKI_AVAILABLE = True
    print("Wikipedia API loaded.")
except Exception:
    WIKI_AVAILABLE = False
    print("wikipedia-api not available — install with: pip install wikipedia-api")


# ─── Abbreviation expansion ───────────────────────────────────────────────────
ABBR_MAP = {
    "pm":   "prime minister",
    "cm":   "chief minister",
    "cj":   "chief justice",
    "dg":   "director general",
    "igp":  "inspector general",
    "sc":   "supreme court",
    "pml":  "pml",
    "pti":  "pti",
    "ppp":  "ppp",
}

def expand_abbreviations(text: str) -> str:
    tokens = text.split()
    return " ".join(ABBR_MAP.get(re.sub(r'[^a-zA-Z]', '', t.lower()), t) for t in tokens)


# ─── Claim word sets ──────────────────────────────────────────────────────────
DEATH_WORDS = {
    "dead", "died", "death", "killed", "assassinated", "murdered",
    "passed", "funeral", "buried", "martyred", "deceased", "expired",
    "shot", "executed", "hanged", "slain", "perished"
}

ARREST_WORDS = {
    "arrested", "jailed", "imprisoned", "detained", "convicted",
    "sentenced", "captured", "jail", "prison", "custody",
    "incarcerated", "remand", "lockup", "booked", "indicted", "nabbed", "charged"
}

RESIGN_WORDS = {
    "resigned", "resign", "quit", "stepped", "removed", "fired",
    "ousted", "dismissed", "sacked", "expelled", "impeached", "deposed", "toppled"
}

NEGATIVE_CLAIM_WORDS = DEATH_WORDS | ARREST_WORDS | RESIGN_WORDS | {
    "banned", "fled", "missing", "disappeared", "hospitalized"
}

TEAM_CLAIM_WORDS = {
    "captain", "plays", "played", "player", "represents", "represent", "represented",
    "squad", "member", "selected", "appointed", "skipper", "captained",
}

WIN_CLAIM_WORDS = {
    "won", "wins", "win", "champion", "champions", "championship",
    "victory", "victorious", "clinched", "triumph", "lifted", "unbeaten",
    "title", "qualified", "qualify"
}

LOSS_CLAIM_WORDS = {
    "lost", "loses", "lose", "eliminated", "knocked", "crashed",
    "crash", "exited", "beaten", "failed", "fell", "exit",
    "disqualified", "relegated", "dropped", "defeated", "conceded"
}

COUNTRY_WORDS = {
    "pakistan", "india", "china", "america", "england", "australia",
    "bangladesh", "afghanistan", "srilanka", "nepal", "bhutan"
}

ACTIVE_WORDS = {
    "returns", "meets", "visits", "announces", "says", "speaks",
    "launches", "wins", "leads", "joins", "attends", "chairs",
    "addresses", "holds", "signs", "calls", "urges", "vows",
    "arrives", "releases", "confirms", "denies", "rejects",
    "approves", "pledges", "warns", "seeks", "files",
    "petitions", "demands", "proposes", "inaugurates",
    "appointed", "sworn", "elected", "named",
}

# Too generic to be a useful Google News search term
GENERIC_SEARCH_WORDS = {
    "is", "are", "was", "were", "the", "a", "an", "and", "or", "but",
    "in", "on", "at", "to", "for", "of", "with", "by", "did", "do",
    "does", "has", "have", "had", "will", "can", "he", "she", "it",
    "they", "we", "you", "his", "her", "this", "that", "from", "into",
    "about", "which", "when", "where", "what", "who", "why", "how",
    "also", "just", "still", "even", "than", "their", "them", "then",
    "pakistan", "india", "china", "america", "world", "country",
    "government", "people", "today", "yesterday", "news", "latest",
    "after", "before", "since", "there", "been", "being", "would",
    "could", "should", "minister", "prime", "chief",
}


# ─── Wikipedia fact lookup ───────────────────────────────────────────────────
def wikipedia_lookup(name: str) -> dict:
    """
    Looks up a person or entity on Wikipedia and returns key facts:
    alive/dead status, current political role, imprisonment status.
    Returns {} if Wikipedia is unavailable or page not found.
    """
    if not WIKI_AVAILABLE or not name or len(name) < 4:
        return {}
    try:
        page = _wiki.page(name)
        if not page.exists():
            return {}
        # Encode safely to avoid Unicode crashes on Windows
        raw_summary = page.summary[:1200]
        summary = raw_summary.encode("ascii", "ignore").decode().lower()
        # Skip disambiguation pages — they have no useful facts
        if "may refer to" in summary or "disambiguation" in summary[:100]:
            return {}
        result  = {"summary": summary}

        death_markers = ["died", "(died", "death", "assassinated",
                         "was killed", "was executed", "was hanged", "was shot dead",
                         "passed away", "deceased", "obituary", "1926  8 september"]
        if any(m in summary for m in death_markers):
            result["alive"] = False
        else:
            result["alive"] = True

        # "has served as PM" = present perfect = CURRENTLY serving
        is_current_pm = ("has served as" in summary and "prime minister" in summary)
        is_former_pm  = not is_current_pm and (
            ("served as" in summary and "prime minister" in summary) or
            ("former" in summary and "prime minister" in summary) or
            "ex-prime minister" in summary or
            "ex prime minister" in summary or
            "was prime minister" in summary or
            "was the prime minister" in summary
        )
        if is_current_pm:
            result["role"] = "prime minister"
        elif is_former_pm:
            result["role"] = "former prime minister"
        elif "prime minister" in summary or "premier of" in summary:
            result["role"] = "prime minister"
        elif "chief minister" in summary:
            result["role"] = "chief minister"
        elif "president of pakistan" in summary or "president of india" in summary:
            result["role"] = "president"
        elif "opposition leader" in summary:
            result["role"] = "opposition leader"

        if "imprisoned" in summary or "in prison" in summary or "in jail" in summary \
                or "incarcerated" in summary or "convicted" in summary:
            result["status"] = "imprisoned"

        # National cricket team captaincy — same present-perfect logic as PM
        nct_in_summary = ("national cricket team" in summary or "pakistan cricket team" in summary)
        if nct_in_summary and "captain" in summary:
            is_current_ncc = "has served as captain" in summary
            is_former_ncc  = not is_current_ncc and (
                "served as captain" in summary or
                "former captain" in summary or
                ("captained" in summary and "national" in summary)
            )
            if is_current_ncc:
                result["national_cricket_captain"] = "current"
            elif is_former_ncc:
                result["national_cricket_captain"] = "former"

        return result
    except Exception:
        return {}


# ─── Cricket league → Wikipedia season page mapping ──────────────────────────
LEAGUE_WIKI_MAP = {
    "psl":                      "Pakistan Super League",
    "pakistan super league":    "Pakistan Super League",
    "ipl":                      "Indian Premier League",
    "indian premier league":    "Indian Premier League",
    "bbl":                      "Big Bash League",
    "big bash league":          "Big Bash League",
    "big bash":                 "Big Bash League",
    "cpl":                      "Caribbean Premier League",
    "caribbean premier league": "Caribbean Premier League",
    "t10":                      "Abu Dhabi T10",
    "abu dhabi t10":            "Abu Dhabi T10",
    "sa20":                     "SA20",
    "lpl":                      "Lanka Premier League",
    "lanka premier league":     "Lanka Premier League",
    "hundred":                  "The Hundred",
}

def detect_league(claim_lower: str) -> str:
    """Returns the Wikipedia league name if a known league is mentioned in the claim."""
    for key, val in LEAGUE_WIKI_MAP.items():
        if key in claim_lower:
            return val
    return ""


def get_player_season_team(player_name: str, league_wiki: str, year: int, cand_team: str) -> str:
    """
    Fetches raw wikitext for a season page (e.g. '2018 Pakistan Super League') via the
    Wikipedia action API, which preserves squad tables that page.text strips away.

    How squad tables work in Wikipedia season articles:
      === Karachi Kings ===        ← team heading
      {| class="wikitable"
      | Babar Azam || Batsman ...  ← player row
      |}
      === Lahore Qalandars ===
      ...

    The team heading always appears BEFORE its players in the raw wikitext.
    We look at the 4000 characters before the player's first mention: if the claimed
    team name is in that window, the player was under that team's section.

    Returns: 'supported' | 'contradicted' | ''
    """
    if not league_wiki or not year:
        return ""

    page_name = f"{year} {league_wiki}"
    api_url = (
        "https://en.wikipedia.org/w/api.php?"
        f"action=query&titles={urllib.parse.quote(page_name)}"
        "&prop=revisions&rvprop=content&rvslots=main&format=json"
    )
    try:
        req = urllib.request.Request(
            api_url, headers={"User-Agent": "VerifyMe-FakeNewsDetector/1.0"}
        )
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8", errors="ignore"))

        pages     = data.get("query", {}).get("pages", {})
        page_data = next(iter(pages.values()), {})
        if "missing" in page_data:
            return ""

        revisions = page_data.get("revisions", [])
        if not revisions:
            return ""

        # Support both old API format (revisions[0]["*"]) and new rvslots format
        raw_wikitext = (
            revisions[0].get("slots", {}).get("main", {}).get("*", "")
            or revisions[0].get("*", "")
        )
        if not raw_wikitext:
            return ""

        # ASCII-safe lowercase for reliable string search
        wtext        = raw_wikitext.encode("ascii", "ignore").decode().lower()
        player_lower = player_name.lower()
        player_last  = player_name.split()[-1].lower()
        cand_team_l  = cand_team.lower()

        # Team must be mentioned in the article at all
        if cand_team_l not in wtext:
            return ""

        # Find player — try full name, fall back to surname
        search_term = ""
        if player_lower in wtext:
            search_term = player_lower
        elif len(player_last) > 4 and player_last in wtext:
            search_term = player_last

        if not search_term:
            return ""  # player not in this season's article

        # Build heading index: [(position, heading_text), ...]
        headings = [
            (m.start(), m.group(1).strip())
            for m in re.finditer(r'==+\s*([^=\n]+?)\s*==+', wtext)
        ]

        # Words that appear in generic tournament/stats section headings (not team names).
        # We only trust "contradicted" when the player is found under a SPECIFIC TEAM
        # section, not under "Group Stage", "Match 5", "Statistics", etc.
        _generic_section_words = {
            "match", "matches", "game", "games", "round", "stage", "group",
            "semi", "final", "finals", "qualifier", "playoff", "playoffs",
            "eliminators", "format", "overview", "background", "history",
            "tournament", "squads", "squad", "teams", "team", "statistics",
            "stats", "records", "standings", "points", "table", "awards",
            "player", "innings", "batting", "bowling", "highlights", "summary",
            "result", "results", "report", "preview", "ceremony", "draft",
            "auction", "retained", "released", "opening", "bracket",
        }

        def _is_team_section(heading: str) -> bool:
            """True if heading looks like a team name, not a generic tournament section."""
            words = re.split(r'[\s\-]+', heading.lower())
            return (
                1 <= len(words) <= 4
                and not any(w in _generic_section_words for w in words)
            )

        # Check ALL occurrences of the player name.
        # The first occurrence may be in the intro (no heading yet); squad table
        # entries appear later under the correct team heading.
        all_positions = [m.start() for m in re.finditer(re.escape(search_term), wtext)]

        confident_other_section = None  # a specific team section ≠ claimed team

        for idx in all_positions:
            section_before = ""
            for pos, heading in headings:
                if pos < idx:
                    section_before = heading.strip()
                else:
                    break

            if not section_before:
                continue  # intro section — no heading to judge by

            # Does this section belong to the claimed team?
            # Match on full name OR any distinctive word (≥4 chars)
            team_words = [w for w in cand_team_l.split() if len(w) >= 4]
            team_match = cand_team_l in section_before or any(
                w in section_before for w in team_words
            )
            if team_match:
                return "supported"  # player explicitly listed under claimed team ✓

            # If this looks like a specific team section (not a generic heading),
            # record it as evidence the player is on a DIFFERENT team.
            if _is_team_section(section_before) and confident_other_section is None:
                confident_other_section = section_before

        # Only return "contradicted" when the player was found under a
        # SPECIFIC OTHER TEAM's section (not a generic match/stats heading).
        if confident_other_section and cand_team_l in wtext:
            return "contradicted"

        # Can't determine — player in article but not under any clear team heading.
        return ""

    except Exception:
        return ""


# ─── Text cleaning (same as training) ────────────────────────────────────────
def clean_text(text: str) -> str:
    text = str(text).lower()
    text = re.sub(r'http\S+|www\S+|https\S+', '', text)
    text = re.sub(r'<.*?>', '', text)
    text = re.sub(r'[^a-zA-Z\s]', '', text)
    text = re.sub(r'\s+', ' ', text).strip()
    return text


def preprocess(text: str):
    cleaned  = clean_text(text)
    entities = []

    if NER_AVAILABLE:
        raw_doc  = nlp(text)
        entities = [{"text": ent.text, "type": ent.label_} for ent in raw_doc.ents]

        if not entities:
            titled_doc = nlp(text.title())
            entities   = [{"text": ent.text, "type": ent.label_} for ent in titled_doc.ents]

        clean_doc   = nlp(cleaned)
        model_input = " ".join([
            token.lemma_ for token in clean_doc
            if not token.is_stop and not token.is_punct and len(token.lemma_) > 2
        ])
    else:
        model_input = cleaned

    return model_input, entities


# ─── Google News RSS ──────────────────────────────────────────────────────────
def search_google_news(query: str, max_results: int = 5) -> list:
    try:
        url  = f"https://news.google.com/rss/search?q={urllib.parse.quote(query)}&hl=en-US&gl=US&ceid=US:en"
        feed = feedparser.parse(url)
        return [
            {
                "title":     e.get("title", ""),
                "link":      e.get("link", ""),
                "published": e.get("published", ""),
                "source":    e.get("source", {}).get("title", "Google News"),
            }
            for e in feed.entries[:max_results]
        ]
    except Exception:
        return []


# ─── Multi-word name phrase extractor ────────────────────────────────────────
# Words that are NOT names even when capitalised
_NOT_NAMES = {
    "Is", "Are", "Was", "Were", "Did", "Does", "Do", "The", "A", "An",
    "And", "Or", "But", "In", "On", "At", "To", "For", "Of", "With", "By",
    "Has", "Have", "Had", "Will", "Can", "That", "This", "From", "Into",
    "About", "Dead", "Alive", "Prime", "Minister", "President", "Chief",
    "Jail", "Prison", "Resign", "Resigned", "Fired", "Killed", "Died",
    "Death", "True", "False", "Real", "Fake", "Pakistan", "India", "China",
    "America", "Their", "Them", "Than", "Then", "Also", "Just", "Still",
    "Even", "Why", "How", "Who", "What", "When", "Where", "Which",
    # Sports/event words capitalised by .title() but NOT names
    "Won", "Win", "Wins", "Winning", "Lost", "Lose", "Beat", "Beats",
    "Cup", "World", "Series", "Match", "Game", "Final", "Semi",
    "Tournament", "League", "Championship", "Trophy", "Title",
    "Election", "Vote", "Votes", "Elected", "Qualify", "Qualified",
    "Cricket", "Football", "Hockey", "Tennis", "Olympic", "Olympics",
    "Icc", "Pcb", "Bcci", "Odi", "T20", "Test",
    # Gender/category qualifiers in sports headlines
    "Mens", "Womens", "Men", "Women", "Ladies", "Senior", "Junior",
    "Boys", "Girls", "Under", "Open", "Indoor", "Outdoor",
    # Action/role verbs that appear between person and team names
    "Plays", "Play", "Playing", "Player", "Represents", "Representing",
    "Captain", "Captains", "Captained", "Scored", "Scores", "Scoring",
    "Team", "National", "Squad", "Member", "Selected", "Appointed",
}

def extract_name_phrases(text: str) -> list:
    """
    Extract consecutive capitalised words that look like proper names.
    'did imran khan resign?' → ['Imran Khan']
    'is nawaz sharif dead?'  → ['Nawaz Sharif']
    """
    titled = text.title()
    words  = re.sub(r'[^a-zA-Z\s]', ' ', titled).split()
    phrases, current = [], []

    for word in words:
        if len(word) > 1 and word not in _NOT_NAMES and word[0].isupper():
            current.append(word)
        else:
            if len(current) >= 2:
                phrases.append(" ".join(current))
            current = []

    if len(current) >= 2:
        phrases.append(" ".join(current))

    return phrases


# ─── Smart search term extraction ────────────────────────────────────────────
def get_search_terms(claim: str, entities: list) -> list:
    # Priority 1: multi-word PERSON entities from NER
    multi_persons = [e["text"] for e in entities
                     if e["type"] == "PERSON" and len(e["text"].split()) > 1]
    if multi_persons:
        return multi_persons[:2]

    # Priority 2: multi-word name phrases extracted from title-cased text
    phrases = extract_name_phrases(claim)
    if phrases:
        return phrases[:2]

    # Priority 3: single-word PERSON if long enough to be specific
    single_persons = [e["text"] for e in entities
                      if e["type"] == "PERSON" and len(e["text"]) > 5]
    if single_persons:
        return single_persons[:2]

    # Priority 4: ORG entities
    orgs = [e["text"] for e in entities if e["type"] == "ORG"]
    if orgs:
        return orgs[:2]

    # Priority 4.5: WIN/result claims — pair GPE subject with EVENT entity
    # e.g. "Pakistan won t20 World Cup" → entities has GPE:Pakistan + EVENT:World Cup 2024
    # → search "Pakistan World Cup 2024" instead of the useless name-phrase fallback
    claim_lower_set = set(re.sub(r'[^a-zA-Z\s]', '', claim).lower().split())
    if claim_lower_set & WIN_CLAIM_WORDS:
        events = [e["text"] for e in entities if e["type"] in ("EVENT", "WORK_OF_ART")]
        gpes   = [e["text"] for e in entities if e["type"] == "GPE"]
        if events:
            subject = gpes[:1] if gpes else []
            return (subject + events[:1])[:3]

    # Priority 5: keyword extraction (excludes generic/location words)
    claim_lower = re.sub(r'[^a-zA-Z\s]', '', claim).lower()
    all_words   = claim_lower.split()

    # For win/loss claims include country names so we get specific results
    if set(all_words) & WIN_CLAIM_WORDS:
        countries    = [w for w in all_words if w in COUNTRY_WORDS]
        content_kw   = [w for w in all_words
                        if w not in GENERIC_SEARCH_WORDS and len(w) > 3]
        combined = (countries[:1] + content_kw)[:3]
        if combined:
            return combined

    words = [w for w in all_words
             if w not in GENERIC_SEARCH_WORDS and len(w) > 3]
    return words[:3]


# ─── Fact-checking engine ─────────────────────────────────────────────────────
def fact_check(claim: str, entities: list) -> tuple[list, str]:
    expanded    = expand_abbreviations(claim)
    claim_words = set(re.sub(r'[^a-zA-Z\s]', '', expanded.lower()).split())

    # ── Wikipedia pre-check (runs before Google News for speed + reliability) ──
    # Only use full names (2+ words) — single words like "Khan" match wrong pages
    person_entities = [e["text"] for e in entities
                       if e["type"] == "PERSON" and len(e["text"].split()) >= 2]
    # Fallback: extract full name phrases from claim text if NER gave only single words
    if not person_entities:
        person_entities = extract_name_phrases(claim)
    wiki_data = {}
    for person in person_entities[:2]:
        data = wikipedia_lookup(person)
        if data:
            wiki_data[person] = data

    # Wikipedia alive check: "is X still alive?" when Wikipedia says dead → contradicted
    if "alive" in claim_words:
        if wiki_data:
            for person, data in wiki_data.items():
                if data.get("alive") is False:
                    sources = search_google_news(" ".join(get_search_terms(expanded, entities)[:2]))
                    return sources, "contradicted"
                if data.get("alive") is True and not (claim_words & DEATH_WORDS):
                    sources = search_google_news(" ".join(get_search_terms(expanded, entities)[:2]))
                    return sources, "supported"
        # Fallback: search "{person} death" so historical deaths still appear in news
        search_terms = get_search_terms(expanded, entities)
        person_term = search_terms[0] if search_terms else ""
        if person_term:
            fallback_sources = search_google_news(person_term + " death")
            if fallback_sources:
                hl_all = " ".join(s["title"].lower() for s in fallback_sources)
                if any(w in hl_all for w in ["died", "death", "passed away", "deceased", "funeral", "obituary"]):
                    return fallback_sources, "contradicted"

    # Wikipedia death check: strong reliable signal for historical/current facts
    if claim_words & DEATH_WORDS and wiki_data:
        for person, data in wiki_data.items():
            if data.get("alive") is False:       # Wikipedia confirms person is dead
                sources = search_google_news(" ".join(get_search_terms(expanded, entities)[:2]))
                return sources, "supported"
            if data.get("alive") is True:        # Wikipedia confirms person is alive
                sources = search_google_news(" ".join(get_search_terms(expanded, entities)[:2]))
                return sources, "contradicted"

    # Wikipedia role check
    if not (claim_words & NEGATIVE_CLAIM_WORDS) and wiki_data:
        claim_says_pm  = ("prime" in claim_words and "minister" in claim_words)
        claim_says_cm  = ("chief" in claim_words and "minister" in claim_words)
        claim_says_pres = "president" in claim_words
        for person, data in wiki_data.items():
            wiki_role = data.get("role", "")
            if claim_says_pm and not claim_says_cm:
                if wiki_role in ("chief minister", "former prime minister"):
                    sources = search_google_news(" ".join(get_search_terms(expanded, entities)[:2]))
                    return sources, "contradicted"
                if wiki_role == "prime minister":
                    sources = search_google_news(" ".join(get_search_terms(expanded, entities)[:2]))
                    return sources, "supported"
            if claim_says_cm and wiki_role == "chief minister":
                sources = search_google_news(" ".join(get_search_terms(expanded, entities)[:2]))
                return sources, "supported"
            if claim_says_pres and wiki_role == "president":
                sources = search_google_news(" ".join(get_search_terms(expanded, entities)[:2]))
                return sources, "supported"

    # ── Google News live fact-check ────────────────────────────────────────────
    search_terms = get_search_terms(expanded, entities)
    if not search_terms:
        return [], "unverified"

    sources = search_google_news(" ".join(search_terms[:2]), max_results=5)
    if not sources:
        return [], "unverified"

    hl_clean = re.sub(r'[^a-zA-Z\s]', '',
                      " ".join(s["title"] for s in sources).lower())
    hl_words = set(hl_clean.split())

    # Detect whether the claim is primarily an action claim
    is_action_claim = bool(claim_words & NEGATIVE_CLAIM_WORDS)

    # ── 1. Death claim ────────────────────────────────────────────────────────
    if claim_words & DEATH_WORDS:
        if hl_words & DEATH_WORDS:
            return sources, "supported"
        return sources, "contradicted"

    # ── 2. Arrest / jail claim ────────────────────────────────────────────────
    if claim_words & ARREST_WORDS:
        jail_confirmed = {
            "arrested", "jailed", "imprisoned", "detained", "convicted",
            "jail", "prison", "custody", "solitary", "remand", "incarcerated"
        }
        if hl_words & jail_confirmed:
            return sources, "supported"
        if hl_words & ACTIVE_WORDS:
            return sources, "contradicted"

    # ── 3. Resignation / removal claim ───────────────────────────────────────
    if claim_words & RESIGN_WORDS:
        resign_confirmed = {
            "resigned", "quit", "removed", "fired", "sacked",
            "dismissed", "stepped", "ousted", "expelled"
        }
        if hl_words & resign_confirmed:
            return sources, "supported"
        if hl_words & ACTIVE_WORDS:
            return sources, "contradicted"

    # ── 4. Win / result claim (sport, election, championship) ────────────────
    # Problem with simple word-set check: "victory OVER Pakistan" has WIN word
    # but Pakistan actually LOST. We need per-headline subject-aware analysis.
    if claim_words & WIN_CLAIM_WORDS:
        # Who does the claim say won?
        claimed_subjects = set()
        for e in entities:
            if e["type"] in ("GPE", "PERSON", "ORG"):
                for w in e["text"].lower().split():
                    if len(w) > 2:
                        claimed_subjects.add(w)

        contradicting = False
        confirming    = False

        for src in sources:
            hl     = src["title"].lower()
            hl_w   = set(re.sub(r'[^a-zA-Z\s]', '', hl).split())
            has_win  = bool(hl_w & WIN_CLAIM_WORDS)
            has_loss = bool(hl_w & LOSS_CLAIM_WORDS)

            for subj in claimed_subjects:
                # Phrases that mean the claimed winner actually LOST:
                #   "victory over Pakistan", "beat Pakistan", "defeats Pakistan"
                loss_phrases = [
                    f"over {subj}", f"beat {subj}", f"beats {subj}",
                    f"defeat {subj}", f"defeats {subj}", f"defeated {subj}",
                    f"eliminated {subj}", f"knocked out {subj}",
                ]
                is_loss_phrase = any(p in hl for p in loss_phrases)

                if is_loss_phrase or (subj in hl_w and has_loss):
                    contradicting = True
                elif subj in hl_w and has_win and not is_loss_phrase:
                    confirming = True

        if contradicting:
            return sources, "contradicted"
        if confirming:
            return sources, "supported"
        # Fallback when no entity context found in headlines
        if hl_words & LOSS_CLAIM_WORDS:
            return sources, "contradicted"

    # ── 4.8 Team membership / captain claim ──────────────────────────────────
    # Works for any league (PSL, IPL, BBL, T10, etc.) — nothing is hardcoded.
    if claim_words & TEAM_CLAIM_WORDS:
        name_phrases     = extract_name_phrases(claim)
        _not_names_lower = {w.lower() for w in _NOT_NAMES}
        org_team = next(
            (e["text"].lower() for e in entities if e["type"] in ("ORG", "PRODUCT")),
            ""
        )

        # ── Team extraction ───────────────────────────────────────────────────
        # Priority 1: NER ORG/PRODUCT entity (most reliable)
        cand_team = org_team

        # Priority 2: "for [team] in/at/year" pattern in raw claim text
        # Handles "shaheen plays for karachi kings in PSL 2018" where NER misses team
        if not cand_team:
            for_pat = re.search(
                r'\bfor\s+([A-Za-z][A-Za-z ]+?)(?=\s+in\b|\s+at\b|\s+\d{4}\b|$)',
                claim, re.IGNORECASE
            )
            if for_pat:
                raw_team = for_pat.group(1).strip()
                # Strip trailing league abbreviation if accidentally included
                raw_team = re.sub(
                    r'\s*\b(psl|ipl|bbl|cpl|t10|sa20|lpl|hundred)\b.*$',
                    '', raw_team, flags=re.IGNORECASE
                ).strip()
                if len(raw_team) > 2:
                    cand_team = raw_team.lower()

        # Priority 3: last name phrase when ≥2 phrases present
        if not cand_team and len(name_phrases) >= 2:
            cand_team = name_phrases[-1].lower()

        # ── Player extraction ─────────────────────────────────────────────────
        # Primary: words before the team-association verb in the raw claim.
        # Works for any case (upper/lower), any language (Babar, Rizwan, Shaheen).
        cand_person = ""
        for tcw in sorted(TEAM_CLAIM_WORDS, key=len, reverse=True):
            idx = claim.lower().find(tcw)
            if idx > 1:
                before_words = [
                    w for w in claim[:idx].split()
                    if len(w) > 2
                    and w.lower() not in _not_names_lower
                    and w.lower() not in GENERIC_SEARCH_WORDS
                ]
                candidate = " ".join(before_words)
                if candidate and candidate.lower() != cand_team:
                    cand_person = candidate
                    break

        # Fallback A: first valid NER PERSON entity (no action-verb contamination)
        if not cand_person:
            valid_ner = [
                p for p in person_entities
                if not any(w.lower() in _not_names_lower for w in p.split())
                and p.lower() != cand_team
            ]
            if valid_ner:
                cand_person = valid_ner[0]

        # Fallback B: first name phrase that differs from the team
        if not cand_person:
            for np in name_phrases:
                if np.lower() != cand_team:
                    cand_person = np
                    break

        if cand_person and cand_team and cand_person.lower() != cand_team:
            # ── Temporal routing ──────────────────────────────────────────────
            # Past year OR past-tense verb  → Wikipedia season page (historical)
            # Current year / no year        → Google News (real-time)
            CURRENT_YEAR    = datetime.datetime.now().year
            PAST_TEAM_WORDS = {"played", "captained", "represented", "led", "was"}
            year_match      = re.search(r'\b(20\d{2})\b', claim)
            claim_year      = int(year_match.group(1)) if year_match else CURRENT_YEAR
            is_historical   = bool(claim_words & PAST_TEAM_WORDS) or (claim_year < CURRENT_YEAR)
            league_wiki     = detect_league(claim.lower())

            if is_historical:
                # ── Tier A: season-specific Wikipedia page ────────────────────
                # e.g. "2018 Pakistan Super League" has full squad tables by team.
                if claim_year < CURRENT_YEAR and league_wiki:
                    season_result = get_player_season_team(
                        cand_person, league_wiki, claim_year, cand_team
                    )
                    if season_result in ("supported", "contradicted"):
                        return sources, season_result

                # ── Tier B: biography fallback ────────────────────────────────
                # Only safe when no explicit year — bio shows CURRENT team, so for
                # year-specific claims ("in PSL 2018") it would give wrong answer
                # if the player changed teams since then.
                if not year_match:
                    wiki_p       = wiki_data.get(cand_person) or wikipedia_lookup(cand_person)
                    wiki_summary = wiki_p.get("summary", "")
                    if wiki_summary:
                        if cand_team in wiki_summary:
                            return sources, "supported"
                        return sources, "contradicted"
                # Year-specific claim with no season-page result → can't determine
            else:
                # ── Current-year: fetch player-focused news ───────────────────
                hl_all      = " ".join(s["title"].lower() for s in sources)
                person_last = cand_person.lower().split()[-1]

                # Word-level team matching: news often uses short names like
                # "Zalmi" instead of "Peshawar Zalmi", "KK" instead of full name.
                # Any word from the team name (≥4 chars) counts as a match.
                team_kw = [w for w in cand_team.split() if len(w) >= 4]

                person_in_hl = cand_person.lower() in hl_all or person_last in hl_all
                team_in_hl   = cand_team in hl_all or any(w in hl_all for w in team_kw)

                # If either player OR team is missing, do a combined search that
                # targets both at once (e.g. "babar peshawar zalmi").
                if not (person_in_hl and team_in_hl):
                    combined = search_google_news(f"{cand_person} {cand_team}")
                    if combined:
                        hl_all  = " ".join(s["title"].lower() for s in combined)
                        sources = combined

                # Per-headline check: player and team must appear in the SAME headline
                # AND that headline must NOT be a match report ("vs" between two teams).
                # Match reports like "Babar Azam | Karachi Kings vs Peshawar Zalmi" mention
                # the player and BOTH teams — we can't tell which is Babar's team from keywords.
                player_lower_c = cand_person.lower()
                positive_match = False
                player_seen    = False
                for src in sources:
                    hl = src["title"].lower()
                    in_hl_player = player_lower_c in hl or person_last in hl
                    in_hl_team   = cand_team in hl or any(w in hl for w in team_kw)
                    if in_hl_player:
                        player_seen = True
                    if in_hl_player and in_hl_team:
                        # Skip match-report headlines — they list both teams with "vs"
                        if " vs " not in hl and " versus " not in hl:
                            positive_match = True
                            break

                if positive_match:
                    return sources, "supported"
                if player_seen:
                    return sources, "contradicted"

        # ── National cricket team captain check ──────────────────────────────
        if "captain" in claim_words and cand_person and not cand_team:
            nat_words = {"pakistan", "national", "cricket", "india", "england",
                         "australia", "bangladesh", "sri", "lanka", "westindies",
                         "west", "indies", "newzealand", "zealand", "afghanistan"}
            if claim_words & nat_words:
                wiki_p = wiki_data.get(cand_person) or wikipedia_lookup(cand_person)
                ncc = wiki_p.get("national_cricket_captain", "")
                if ncc == "current":
                    return sources, "supported"
                elif ncc == "former":
                    return sources, "contradicted"

    # ── 5. Role / position claim (only when NOT an action claim) ─────────────
    if not is_action_claim:
        claim_says_pm  = ("prime" in claim_words and "minister" in claim_words) or "premier" in claim_words
        claim_says_cm  = "chief" in claim_words and "minister" in claim_words
        claim_says_pres = "president" in claim_words

        if claim_says_pm and not claim_says_cm:
            cm_in_hl = "chief" in hl_words or "cm" in hl_words or "provincial" in hl_words
            all_hl_text = " ".join(s["title"].lower() for s in sources)
            former_pm_in_hl = any(p in all_hl_text for p in [
                "former pm", "ex pm", "ex-pm", "former prime minister",
                "ex prime minister", "former pakistani pm", "ousted pm",
                "ex-prime minister", "deposed pm"
            ])
            pm_in_hl = (("prime" in hl_words and "minister" in hl_words)
                        or "premier" in hl_words
                        or "pm" in hl_words)
            if former_pm_in_hl or (cm_in_hl and not pm_in_hl):
                return sources, "contradicted"
            if pm_in_hl and not former_pm_in_hl:
                return sources, "supported"

        if claim_says_cm:
            if "chief" in hl_words or "cm" in hl_words:
                return sources, "supported"

        if claim_says_pres:
            if "president" in hl_words:
                return sources, "supported"
            if "prime" in hl_words and "minister" in hl_words:
                return sources, "contradicted"

    # ── 6. Generic negative claim ─────────────────────────────────────────────
    if claim_words & NEGATIVE_CLAIM_WORDS:
        if hl_words & ACTIVE_WORDS:
            return sources, "contradicted"

    return sources, "unverified"


# ─── API ──────────────────────────────────────────────────────────────────────
class PredictRequest(BaseModel):
    text: str


@app.post("/predict")
def predict(req: PredictRequest):
    raw = req.text.strip()
    if len(raw) < 10:
        raise HTTPException(status_code=400, detail="Text too short.")

    model_input, entities = preprocess(raw)

    if USE_BERT:
        import torch
        inputs = bert_tokenizer(
            model_input, return_tensors="pt",
            truncation=True, padding=True, max_length=128
        )
        with torch.no_grad():
            logits = bert_model(**inputs).logits
        import torch.nn.functional as F
        probs_tensor = F.softmax(logits, dim=1)[0]
        probs        = probs_tensor.numpy()
        pred         = int(probs.argmax())
        label        = id2label[pred]
        confidence   = round(float(probs[pred]) * 100, 1)
    else:
        pred       = model.predict([model_input])[0]
        probs      = model.predict_proba([model_input])[0]
        label      = label_encoder.inverse_transform([pred])[0]
        confidence = round(float(probs[pred]) * 100, 1)

    if max(probs) < 0.50:
        label = "uncertain"

    sources, fact_verdict = fact_check(raw, entities)

    if fact_verdict == "contradicted" and label in ("real", "uncertain"):
        label      = "fake"
        confidence = max(confidence, 72.0)
    elif fact_verdict == "supported" and label in ("fake", "uncertain"):
        label      = "real"
        confidence = max(confidence, 72.0)

    return {
        "label":        label,
        "confidence":   confidence,
        "entities":     entities,
        "sources":      sources,
        "fact_verdict": fact_verdict,
    }


@app.get("/health")
def health():
    return {"status": "ok"}
