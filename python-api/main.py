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
        from transformers import logging as _hf_logging
        _hf_logging.set_verbosity_error()   # suppress weight-loading progress bar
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

# Used only for _NOT_NAMES auto-expansion — NOT for fact-checking decisions.
# Fact-checking uses _headlines_show_activity() (spaCy POS) instead.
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
    if not WIKI_AVAILABLE or not name or len(name) < 4:
        return {}
    try:
        page = _wiki.page(name)
        if not page.exists():
            return {}
        raw_summary = page.summary[:4000]
        summary = raw_summary.encode("ascii", "ignore").decode().lower()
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
    for key, val in LEAGUE_WIKI_MAP.items():
        if key in claim_lower:
            return val
    return ""


# ─── Known cricket team full names (for claim scanning) ──────────────────────
KNOWN_CRICKET_TEAMS = [
    # PSL
    "Peshawar Zalmi", "Islamabad United", "Karachi Kings",
    "Lahore Qalandars", "Quetta Gladiators", "Multan Sultans",
    "Hyderabad Kingsmen",
    # IPL
    "Mumbai Indians", "Chennai Super Kings", "Royal Challengers Bangalore",
    "Kolkata Knight Riders", "Delhi Capitals", "Rajasthan Royals",
    "Punjab Kings", "Lucknow Super Giants", "Gujarat Titans",
    "Sunrisers Hyderabad",
    # BBL
    "Sydney Sixers", "Melbourne Stars", "Perth Scorchers",
    "Brisbane Heat", "Adelaide Strikers", "Hobart Hurricanes",
    "Melbourne Renegades", "Sydney Thunder",
]

def find_cricket_team_in_claim(claim: str) -> str:
    claim_lower = claim.lower()
    for team in KNOWN_CRICKET_TEAMS:
        if team.lower() in claim_lower:
            return team
    return ""


def get_player_season_team(player_name: str, league_wiki: str, year: int, cand_team: str) -> str:
    """
    Fetches raw wikitext for a season page (e.g. '2018 Pakistan Super League') and
    determines whether the player was on the claimed team that season.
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

        raw_wikitext = (
            revisions[0].get("slots", {}).get("main", {}).get("*", "")
            or revisions[0].get("*", "")
        )
        if not raw_wikitext:
            return ""

        wtext        = raw_wikitext.encode("ascii", "ignore").decode().lower()
        player_lower = player_name.lower()
        player_last  = player_name.split()[-1].lower()
        cand_team_l  = cand_team.lower()

        if cand_team_l not in wtext:
            return ""

        search_term = ""
        if player_lower in wtext:
            search_term = player_lower
        elif len(player_last) > 4 and player_last in wtext:
            search_term = player_last

        if not search_term:
            return ""  # player not in this season's article — can't determine

        headings = [
            (m.start(), m.group(1).strip())
            for m in re.finditer(r'==+\s*([^=\n]+?)\s*==+', wtext)
        ]

        _generic_section_words = {
            "match", "matches", "game", "games", "round", "stage", "group",
            "semi", "final", "finals", "qualifier", "playoff", "playoffs",
            "eliminators", "eliminator", "format", "overview", "background",
            "history", "tournament", "squads", "squad", "teams", "team",
            "statistics", "stats", "records", "standings", "points", "table",
            "awards", "award", "player", "innings", "batting", "bowling",
            "highlights", "summary", "result", "results", "report", "preview",
            "ceremony", "draft", "auction", "retained", "released", "opening",
            "bracket", "most", "runs", "wickets", "highest", "scorer",
            "league", "fixtures", "fixture", "progression", "broadcast",
            "marketing", "venues", "venue", "umpires", "umpire", "officials",
            "referees", "referee", "trophy", "prize", "money", "season",
            "controversies", "controversy", "security", "protocol", "breach",
            "tampering", "inappropriate", "gesture", "footnotes", "end",
        }

        def _is_team_section(heading: str) -> bool:
            words = re.split(r'[\s\-]+', heading.lower())
            return (
                1 <= len(words) <= 4
                and not any(w in _generic_section_words for w in words)
            )

        all_positions = [m.start() for m in re.finditer(re.escape(search_term), wtext)]
        team_words    = [w for w in cand_team_l.split() if len(w) >= 4]

        confident_other_section = None

        for idx in all_positions:
            # Proximity check: look only in the 40 chars AFTER the player name.
            # Cricket Wikipedia articles attribute players as "[[Player]] (Team)"
            # so the team appears immediately after the player.  Checking only
            # forward prevents match-scorecard opponents ("KK won the toss") that
            # appear BEFORE the player's own attribution from causing false matches.
            local_after = wtext[idx + len(search_term):idx + len(search_term) + 40]
            if cand_team_l in local_after or any(w in local_after for w in team_words):
                return "supported"

            section_before = ""
            for pos, heading in headings:
                if pos < idx:
                    section_before = heading.strip()
                else:
                    break

            if not section_before:
                continue

            team_match = cand_team_l in section_before or any(
                w in section_before for w in team_words
            )
            if team_match:
                return "supported"

            if _is_team_section(section_before) and confident_other_section is None:
                confident_other_section = section_before

        if confident_other_section and cand_team_l in wtext:
            return "contradicted"

        # ── Fallback: squad-table column detection ────────────────────────
        # Some season pages (e.g. 2016 PSL) list all team squads in one
        # wikitable where teams are column headers (! [[Team Name]]) and
        # players fill each |valign=top| separated column.  Heading-based
        # search fails here because the only section heading is "squads"
        # (generic), not the individual team name.  We resolve by finding
        # which column cell contains the player and matching its column index
        # to the ordered team headers extracted from the same table.
        vt_positions = [m.start() for m in re.finditer(r'\|valign=top\|', wtext)]
        for p_idx, vt_pos in enumerate(vt_positions):
            end_pos = (vt_positions[p_idx + 1]
                       if p_idx + 1 < len(vt_positions) else len(wtext))
            cell_text = wtext[vt_pos:end_pos]
            if search_term not in cell_text:
                continue
            # Found the player's cell.  Locate the table that owns this cell.
            table_start = wtext.rfind('{|', 0, vt_pos)
            if table_start < 0:
                continue
            header_section = wtext[table_start:vt_pos]
            # Extract column team names from "! [width=...] [[Team Name]]" headers.
            col_teams_raw = re.findall(
                r'!\s*(?:[^\|\n]*\|)?\s*\[\[([^\]|#\n]+)',
                header_section
            )
            col_teams_list = [t.strip().lower() for t in col_teams_raw]
            # Column index = number of |valign=top| separators between
            # the table start and this cell's separator.
            col_idx = len(re.findall(r'\|valign=top\|', wtext[table_start:vt_pos]))
            if not col_teams_list or col_idx >= len(col_teams_list):
                continue
            col_team = col_teams_list[col_idx]
            t_words  = [w for w in cand_team_l.split() if len(w) >= 4]
            if cand_team_l in col_team or any(w in col_team for w in t_words):
                return "supported"
            return "contradicted"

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

        entities    = _clean_entities(entities, text)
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
_NOT_NAMES = {
    # ── Auxiliary / modal verbs ───────────────────────────────────────────────
    "Is", "Are", "Was", "Were", "Be", "Been", "Being",
    "Did", "Does", "Do", "Done",
    "Has", "Have", "Had",
    "Will", "Would", "Can", "Could", "Should", "Shall", "May", "Might", "Must",
    # ── Articles, conjunctions, prepositions ─────────────────────────────────
    "The", "A", "An",
    "And", "Or", "But", "Nor", "So", "Yet",
    "In", "On", "At", "To", "For", "Of", "With", "By", "From", "Into",
    "About", "Above", "Below", "Between", "Against", "Among", "Around",
    "After", "Before", "During", "Since", "Until", "While", "Without",
    "That", "This", "These", "Those", "Such",
    # ── Pronouns / determiners ────────────────────────────────────────────────
    "He", "She", "It", "They", "We", "You", "I",
    "His", "Her", "Its", "Their", "Our", "Your", "My",
    "Him", "Them", "Us",
    "Who", "Whom", "Whose", "Which", "What", "When", "Where", "Why", "How",
    "Than", "Then", "Also", "Just", "Still", "Even", "Not", "No", "Yes",
    # ── Common general verbs ──────────────────────────────────────────────────
    "Say", "Says", "Said", "Tell", "Tells", "Told",
    "Make", "Makes", "Made", "Take", "Takes", "Took",
    "Give", "Gives", "Gave", "Get", "Gets", "Got",
    "Come", "Comes", "Came", "Go", "Goes", "Went",
    "See", "Sees", "Saw", "Know", "Knows", "Knew",
    "Think", "Thinks", "Thought", "Put", "Keep", "Kept",
    "Claim", "Claims", "Claimed", "Alleged", "Reportedly",
    "According", "Report", "Reports", "Reported", "Sources",
    "Face", "Faces", "Faced", "Show", "Shows", "Showed",
    # ── Status / claim words ──────────────────────────────────────────────────
    "Dead", "Alive", "Missing",
    "True", "False", "Real", "Fake", "Correct", "Wrong",
    "Former", "Current", "Ex", "Late", "New", "Recent",
    # ── Role / title words ────────────────────────────────────────────────────
    "Prime", "Minister", "President", "Chief", "Governor", "Senator",
    "Mayor", "General", "Colonel", "Admiral", "Commander",
    "Chairman", "Secretary", "Deputy", "Assistant", "Director",
    "Manager", "Coach", "Trainer", "Officer", "Inspector", "Commissioner",
    "Judge", "Justice", "Federal", "Provincial", "Local",
    "Jail", "Prison", "Custody",
    "Resign", "Resigned", "Fired", "Killed", "Died", "Death",
    # ── Country / region names ────────────────────────────────────────────────
    "Pakistan", "India", "China", "America", "England", "Australia",
    "Bangladesh", "Afghanistan", "Britain", "France", "Germany",
    "Russia", "Saudi", "Arabia", "Iran", "Turkey", "Nepal",
    "Punjab", "Sindh", "Balochistan", "Kashmir",
    "Asian", "European", "American", "Pakistani", "Indian", "British",
    # ── Time / quantity words ─────────────────────────────────────────────────
    "Year", "Years", "Month", "Months", "Week", "Weeks", "Day", "Days",
    "Time", "Hour", "First", "Second", "Third", "Last", "Next",
    "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    # ── Sports / cricket specific ─────────────────────────────────────────────
    "Won", "Win", "Wins", "Winning", "Lost", "Lose", "Beat", "Beats",
    "Cup", "World", "Series", "Match", "Game", "Final", "Semi",
    "Tournament", "League", "Championship", "Trophy", "Title",
    "Election", "Vote", "Votes", "Elected", "Qualify", "Qualified",
    "Cricket", "Football", "Hockey", "Tennis", "Olympic", "Olympics",
    "Icc", "Pcb", "Bcci", "Odi", "T20", "Test",
    "Batting", "Bowling", "Fielding", "Wicket", "Wickets",
    "Innings", "Over", "Overs", "Ball", "Runs", "Century", "Fifty",
    # ── Gender / category qualifiers ─────────────────────────────────────────
    "Mens", "Womens", "Men", "Women", "Ladies", "Senior", "Junior",
    "Boys", "Girls", "Under", "Open", "Indoor", "Outdoor",
    # ── Action / role verbs ───────────────────────────────────────────────────
    "Plays", "Play", "Playing", "Player", "Represents", "Representing",
    "Captain", "Captains", "Captained", "Scored", "Scores", "Scoring",
    "Team", "National", "Squad", "Member", "Selected", "Appointed",
}

_NOT_NAMES |= {w.title() for w in (
    TEAM_CLAIM_WORDS | WIN_CLAIM_WORDS | LOSS_CLAIM_WORDS |
    NEGATIVE_CLAIM_WORDS | ACTIVE_WORDS
)}

_NOT_NAMES_LOWER = {w.lower() for w in _NOT_NAMES}

def _clean_entities(entities: list, text: str = "") -> list:
    if not entities:
        return entities

    pos_map: dict = {}
    if NER_AVAILABLE and text:
        try:
            for token in nlp(text):
                pos_map[token.text.lower()] = token.pos_
        except Exception:
            pass

    result = []
    for e in entities:
        if e["type"] == "PERSON":
            clean_words = [
                w for w in e["text"].split()
                if pos_map.get(w.lower(), "") not in ("VERB", "AUX")
                and w.lower() not in _NOT_NAMES_LOWER
            ]
            if clean_words:
                result.append({"text": " ".join(clean_words), "type": "PERSON"})
        else:
            result.append(e)
    return result


def extract_name_phrases(text: str) -> list:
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


def _headlines_show_activity(sources: list) -> bool:
    if not sources:
        return False
    if not NER_AVAILABLE:
        return True
    try:
        for src in sources:
            doc = nlp(src["title"])
            for token in doc:
                if token.pos_ == "VERB" and token.tag_ in ("VBZ", "VBP", "VBG"):
                    return True
    except Exception:
        return bool(sources)
    return False


# ─── Smart search term extraction ────────────────────────────────────────────
def get_search_terms(claim: str, entities: list) -> list:
    multi_persons = [e["text"] for e in entities
                     if e["type"] == "PERSON" and len(e["text"].split()) > 1]
    if multi_persons:
        return multi_persons[:2]

    phrases = extract_name_phrases(claim)
    if phrases:
        return phrases[:2]

    single_persons = [e["text"] for e in entities
                      if e["type"] == "PERSON" and len(e["text"]) > 5]
    if single_persons:
        return single_persons[:2]

    orgs = [e["text"] for e in entities if e["type"] == "ORG"]
    if orgs:
        return orgs[:2]

    claim_lower_set = set(re.sub(r'[^a-zA-Z\s]', '', claim).lower().split())
    if claim_lower_set & WIN_CLAIM_WORDS:
        events = [e["text"] for e in entities if e["type"] in ("EVENT", "WORK_OF_ART")]
        gpes   = [e["text"] for e in entities if e["type"] == "GPE"]
        if events:
            subject = gpes[:1] if gpes else []
            return (subject + events[:1])[:3]

    claim_lower = re.sub(r'[^a-zA-Z\s]', '', claim).lower()
    all_words   = claim_lower.split()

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

    person_entities = [e["text"] for e in entities
                       if e["type"] == "PERSON" and len(e["text"].split()) >= 2]
    if not person_entities:
        person_entities = extract_name_phrases(claim)
    wiki_data = {}
    for person in person_entities[:2]:
        data = wikipedia_lookup(person)
        if data:
            wiki_data[person] = data

    if "alive" in claim_words:
        if wiki_data:
            for person, data in wiki_data.items():
                if data.get("alive") is False:
                    sources = search_google_news(" ".join(get_search_terms(expanded, entities)[:2]))
                    return sources, "contradicted"
                if data.get("alive") is True and not (claim_words & DEATH_WORDS):
                    sources = search_google_news(" ".join(get_search_terms(expanded, entities)[:2]))
                    return sources, "supported"
        search_terms = get_search_terms(expanded, entities)
        person_term = search_terms[0] if search_terms else ""
        if person_term:
            fallback_sources = search_google_news(person_term + " death")
            if fallback_sources:
                hl_all = " ".join(s["title"].lower() for s in fallback_sources)
                if any(w in hl_all for w in ["died", "death", "passed away", "deceased", "funeral", "obituary"]):
                    return fallback_sources, "contradicted"

    if claim_words & DEATH_WORDS and wiki_data:
        for person, data in wiki_data.items():
            if data.get("alive") is False:
                sources = search_google_news(" ".join(get_search_terms(expanded, entities)[:2]))
                return sources, "supported"
            if data.get("alive") is True:
                sources = search_google_news(" ".join(get_search_terms(expanded, entities)[:2]))
                return sources, "contradicted"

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
        if sources:
            return sources, "contradicted"

    # ── 3. Resignation / removal claim ───────────────────────────────────────
    if claim_words & RESIGN_WORDS:
        resign_confirmed = {
            "resigned", "quit", "removed", "fired", "sacked",
            "dismissed", "stepped", "ousted", "expelled"
        }
        if hl_words & resign_confirmed:
            return sources, "supported"
        if sources:
            return sources, "contradicted"

    # ── 4. Win / result claim ─────────────────────────────────────────────────
    if claim_words & WIN_CLAIM_WORDS:
        claimed_subjects = set()
        for e in entities:
            if e["type"] in ("GPE", "PERSON", "ORG"):
                for w in e["text"].lower().split():
                    if len(w) > 2:
                        claimed_subjects.add(w)

        cricket_team = find_cricket_team_in_claim(expanded)
        if cricket_team:
            for w in cricket_team.lower().split():
                if len(w) > 3:
                    claimed_subjects.add(w)

        league_in_win = detect_league(expanded.lower())
        if league_in_win and claimed_subjects:
            year_m = re.search(r'\b(20\d{2})\b', expanded)
            if year_m:
                champ_q   = f"{year_m.group(1)} {league_in_win} winner champion"
                champ_src = search_google_news(champ_q, max_results=5)
                if champ_src:
                    champ_hl = " ".join(s["title"].lower() for s in champ_src)
                    for subj in claimed_subjects:
                        if subj in champ_hl:
                            return champ_src, "supported"
                    return champ_src, "contradicted"

        contradicting = False
        confirming    = False

        for src in sources:
            hl     = src["title"].lower()
            hl_w   = set(re.sub(r'[^a-zA-Z\s]', '', hl).split())
            has_win  = bool(hl_w & WIN_CLAIM_WORDS)
            has_loss = bool(hl_w & LOSS_CLAIM_WORDS)

            for subj in claimed_subjects:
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
        if hl_words & LOSS_CLAIM_WORDS:
            return sources, "contradicted"

    # ── 4.8 Team membership / captain claim ──────────────────────────────────
    if claim_words & TEAM_CLAIM_WORDS:
        name_phrases     = extract_name_phrases(claim)
        _not_names_lower = {w.lower() for w in _NOT_NAMES}
        org_team = next(
            (e["text"].lower() for e in entities if e["type"] in ("ORG", "PRODUCT", "FAC")),
            ""
        )

        cand_team = org_team

        if not cand_team:
            for_pat = re.search(
                r'\bfor\s+([A-Za-z][A-Za-z ]+?)(?=\s+in\b|\s+at\b|\s+\d{4}\b|$)',
                claim, re.IGNORECASE
            )
            if for_pat:
                raw_team = for_pat.group(1).strip()
                raw_team = re.sub(
                    r'\s*\b(psl|ipl|bbl|cpl|t10|sa20|lpl|hundred)\b.*$',
                    '', raw_team, flags=re.IGNORECASE
                ).strip()
                if len(raw_team) > 2:
                    cand_team = raw_team.lower()

        if not cand_team and len(name_phrases) >= 2:
            cand_team = name_phrases[-1].lower()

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

        if not cand_person:
            valid_ner = [
                p for p in person_entities
                if not any(w.lower() in _not_names_lower for w in p.split())
                and p.lower() != cand_team
            ]
            if valid_ner:
                cand_person = valid_ner[0]

        if not cand_person:
            for np in name_phrases:
                if np.lower() != cand_team:
                    cand_person = np
                    break

        if cand_person and cand_team and cand_person.lower() != cand_team:
            CURRENT_YEAR  = datetime.datetime.now().year
            year_match    = re.search(r'\b(20\d{2})\b', claim)
            claim_year    = int(year_match.group(1)) if year_match else CURRENT_YEAR
            is_historical = claim_year < CURRENT_YEAR
            league_wiki   = detect_league(claim.lower())

            # ── Tier A: Wikipedia season page (any year) ──────────────────────
            # Season articles carry squad tables — most reliable signal.
            # Runs for ALL years including current season.
            if league_wiki and year_match:
                season_result = get_player_season_team(
                    cand_person, league_wiki, claim_year, cand_team
                )
                if season_result in ("supported", "contradicted"):
                    return sources, season_result

            if is_historical:
                if not year_match:
                    # Timeless claim (no year in text) — bio reflects current team,
                    # valid evidence for whether player ever played for this team.
                    wiki_p = (wiki_data.get(cand_person)
                              or wiki_data.get(cand_person.title())
                              or wikipedia_lookup(cand_person.title()))
                    wiki_summary = wiki_p.get("summary", "")
                    if wiki_summary:
                        team_in_bio = cand_team in wiki_summary
                        return sources, "supported" if team_in_bio else "contradicted"
                # Year-specific historical claim: bio reflects current team only —
                # using it would confuse present-day membership with past seasons.
                # Tier A (season page) is the only reliable source; if it returned
                # no match, we cannot determine the historical assignment.
            else:
                # ── Current-year: 5-tier player-team verification ─────────────
                person_last    = cand_person.lower().split()[-1]
                player_lower_c = cand_person.lower()
                team_kw        = [w for w in cand_team.split() if len(w) >= 4]
                is_full_name   = len(cand_person.split()) >= 2

                # ── Tier B: Wikipedia team page ───────────────────────────────
                # Only trust if the player's name is directly tied to an
                # active-role signal (captain, signed, retained, etc.) within
                # 60 chars — prevents false positives from historical stats
                # mentions where "player X" appears near unrelated squad text.
                if WIKI_AVAILABLE and is_full_name:
                    try:
                        t_page = _wiki.page(cand_team.title())
                        if t_page.exists():
                            t_text = t_page.text[:8000].encode("ascii", "ignore").decode().lower()
                            _pl_esc = re.escape(player_lower_c)
                            _la_esc = re.escape(person_last)
                            _yr     = str(claim_year)
                            _role   = r'(?:captain|captained|captains|signed|retained|leads?\b|current|squad|member|plays\s+for)'
                            _active_patterns = [
                                rf'{_pl_esc}.{{0,60}}{_role}',
                                rf'{_role}.{{0,60}}{_pl_esc}',
                                rf'{_pl_esc}.{{0,80}}{_yr}',
                                rf'{_yr}.{{0,80}}{_pl_esc}',
                                rf'{_la_esc}.{{0,60}}{_role}',
                                rf'{_role}.{{0,60}}{_la_esc}',
                            ]
                            if any(re.search(p, t_text) for p in _active_patterns):
                                return sources, "supported"
                    except Exception:
                        pass

                # ── Tier C: Google News squad-specific search ─────────────────
                if is_full_name:
                    for sq_q in [f"{cand_person.title()} {cand_team} squad",
                                 f"{cand_person.title()} {cand_team} {claim_year}"]:
                        sq_src = search_google_news(sq_q, max_results=3)
                        if sq_src:
                            for sq_hl in [s["title"].lower() for s in sq_src]:
                                p_in = player_lower_c in sq_hl or person_last in sq_hl
                                t_in = cand_team in sq_hl or any(w in sq_hl for w in team_kw)
                                if p_in and t_in and " vs " not in sq_hl and " versus " not in sq_hl:
                                    return sq_src, "supported"

                # ── Tier D: Google News match reports (before-vs position) ─────
                hl_all       = " ".join(s["title"].lower() for s in sources)
                person_in_hl = player_lower_c in hl_all or person_last in hl_all
                team_in_hl   = cand_team in hl_all or any(w in hl_all for w in team_kw)
                if not (person_in_hl and team_in_hl):
                    combined = search_google_news(f"{cand_person} {cand_team}")
                    if combined:
                        hl_all  = " ".join(s["title"].lower() for s in combined)
                        sources = combined
                positive_match = False
                player_seen    = False
                for src in sources:
                    hl = src["title"].lower()
                    in_hl_player = player_lower_c in hl or person_last in hl
                    in_hl_team   = cand_team in hl or any(w in hl for w in team_kw)
                    if in_hl_player:
                        player_seen = True
                    if in_hl_player and in_hl_team:
                        if " vs " not in hl and " versus " not in hl:
                            positive_match = True
                            break
                        else:
                            sep = hl.find(" vs ") if " vs " in hl else hl.find(" versus ")
                            if cand_team in hl[:sep] or any(w in hl[:sep] for w in team_kw):
                                positive_match = True
                                break
                if positive_match and is_full_name:
                    return sources, "supported"

                # ── Tier E: Player bio fallback ───────────────────────────────
                if player_seen and is_full_name:
                    _wiki_p = (wiki_data.get(cand_person)
                               or wiki_data.get(cand_person.title())
                               or wikipedia_lookup(cand_person.title()))
                    _bio = _wiki_p.get("summary", "")
                    if _bio:
                        _team_in_bio = cand_team in _bio or any(w in _bio for w in team_kw)
                        if _team_in_bio:
                            return sources, "supported"
                        # Bio doesn't mention the team — absence is not contradiction;
                        # lead sections focus on international career, not franchise.

                if league_wiki and cand_person and is_full_name:
                    p_src = search_google_news(f"{cand_person} PSL", max_results=3)
                    if not p_src:
                        p_src = search_google_news(f"{cand_person} cricket", max_results=3)
                    if p_src:
                        p_hl = " ".join(s["title"].lower() for s in p_src)
                        if player_lower_c in p_hl or person_last in p_hl:
                            if cand_team in p_hl or any(w in p_hl for w in team_kw):
                                return p_src, "supported"
                            return p_src, "contradicted"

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

    # ── 5. Role / position claim ──────────────────────────────────────────────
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
        if _headlines_show_activity(sources):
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
