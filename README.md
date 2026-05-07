# Sadaqat

> **صداقت** — sincerity, truthfulness.
>
> Tell what's real from what's not.

Sadaqat is a misinformation-verification product. Paste a news article, a social post, or a single claim — get back a clear verdict, a confidence score, and the actual sources the verdict was grounded in. Never invented evidence. Never a black box.

---

## What it does

- **Verifies text content** — articles, tweets, WhatsApp forwards, single claims.
- **Returns a sourced verdict** — `Real / Fake / Misleading / Unverified` with a confidence score.
- **Cites real evidence** — every verdict opens up to the Wikipedia and live news articles that informed it.
- **Conversational explainer** — a built-in assistant ("VerifyBot") explains the reasoning in plain language.
- **Tuned for South Asia** — Pakistan-aware news context, while still working on global content.
- **Image and short-form video support** — on the roadmap.

---

## Tech stack

| Layer | Stack |
|---|---|
| Frontend | Next.js 15 (App Router) · React 19 · Tailwind v4 · Lucide icons |
| Typography | Instrument Serif (display) + Inter (UI), via `next/font` |
| Backend (API routes) | Next.js Route Handlers (Node runtime) |
| Database | MongoDB Atlas |
| Auth | Email + password with bcrypt + cookie session, optional OTP via Gmail SMTP |
| LLM (chat assistant) | Google Gemini 1.5 Flash |
| ML service (verifier) | FastAPI · DistilBERT / TF-IDF · spaCy NER · Wikipedia + Google News (optional, runs locally on `:8000`) |

The frontend works fully on its own; the FastAPI service is only required when you want to actually run a verification end-to-end against the model.

---

## Project structure

```
my-verifyme-app/
├── app/                    # Next.js App Router
│   ├── (marketing pages)   # /, /features, /working, /pricing, /contact, /getStarted
│   ├── (auth pages)        # /login, /signup, /forgetPassword
│   ├── upload/             # /upload, /upload/content, /upload/content/[type]
│   ├── verification/       # /verification (loading) + /verificationResult
│   ├── chatbot/            # /chatbot — embedded VerifyBot
│   ├── feedback/           # user feedback form
│   ├── subscribe/[plan]/   # bank-transfer subscription flow
│   ├── admin/              # /admin dashboard + 5 tabs
│   ├── api/                # API routes (auth, verify, chat, admin, feedback, etc.)
│   ├── components/         # shared UI (Navbar, Footer, AuthShell, Logo, …)
│   ├── lib/                # mongodb, session, quota
│   └── globals.css         # design tokens + primitives (.btn .card .field .badge .eyebrow)
├── components/             # legacy/shared client components (ChatWidget, UploadContentForm)
├── python-api/             # FastAPI ML service (optional)
├── scripts/                # one-off helpers (seed accounts, etc.)
├── middleware.js           # route protection (public / protected / admin)
└── tailwind.config.js
```

---

## Design system

The UI follows a single design direction called **Quiet Authority**: a monochrome warm-slate base with a single cyan accent. Editorial serif headlines + Inter UI.

- **Tokens** live in `app/globals.css` as CSS variables (`--bg`, `--surface`, `--text`, `--accent`, `--success`, `--danger`, …) with light + dark parity.
- **Primitives** are CSS classes in the same file: `.btn` (with `-primary / -accent / -secondary / -ghost / -danger` and `-sm / -lg / -xl`), `.card`, `.field`, `.badge`, `.eyebrow`, `.section`, `.container-page`.
- **Type scale** (consistent across all 17 pages):
  - Homepage hero H1: `text-5xl sm:text-6xl md:text-7xl` (serif)
  - Subpage / section H1–H2: `text-4xl sm:text-5xl md:text-6xl` (serif)
  - Card title: `text-2xl` (serif) — small grids — or `text-3xl sm:text-4xl` (serif) — medium emphasis
  - Body: `text-sm` / `text-base`, `leading-relaxed`
  - Eyebrow: `.eyebrow` class

Theme is toggled via a `data-theme="dark"` attribute on `<html>`.

---

## Getting started

### Prerequisites

- Node.js **18+** (20 recommended)
- npm / pnpm / yarn
- A MongoDB connection string
- (Optional) Google Gemini API key for the chat assistant
- (Optional) Gmail SMTP credentials for OTP login & contact emails
- (Optional) Python 3.10+ if you also want to run the ML verifier locally

### 1. Install

```bash
npm install
```

### 2. Configure environment

Create `.env.local` in `my-verifyme-app/`:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<host>/<db>?retryWrites=true&w=majority
MONGODB_DB=verifyme

# Email / OTP (Gmail app password)
SMTP_USER=you@example.com
SMTP_PASS=<gmail-app-password>

# Chat assistant (optional)
GEMINI_API_KEY=<your-gemini-key>

# Python ML service (optional)
PYTHON_API_URL=http://localhost:8000
```

### 3. Seed an admin + a demo user (optional but useful)

A small script is included to create one admin and one regular user with hashed passwords and `lastLogin` set so the OTP flow is skipped on first login.

```bash
node scripts/seed-accounts.mjs
```

Edit `scripts/seed-accounts.mjs` to change emails and passwords before running it.

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. (Optional) Run the Python verifier

```bash
cd python-api
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Without it, marketing/auth/admin pages all work; the live verification will fail because there's no model behind the `/api/verify` route.

---

## Routes

### Public (marketing)
| Path | Purpose |
|---|---|
| `/` | Landing — hero, live preview, what we verify, how it works, capabilities, voices, FAQ |
| `/features` | Feature grid + product principles |
| `/working` | How verification works, end-to-end |
| `/pricing` | Plans + comparison + FAQ |
| `/contact` | Contact form |
| `/getStarted` | Guest vs account choice |

### Auth
`/login` · `/signup` · `/forgetPassword` — split-layout pages with the brand panel on the right.

### App (requires session)
| Path | Purpose |
|---|---|
| `/upload` | Dashboard greeting, today's stats, content-type chooser |
| `/upload/content` | Pick a content type |
| `/upload/content/[type]` | Upload form |
| `/verification` | Loading screen while the verifier runs |
| `/verificationResult` | Verdict + confidence + explanation + sources + feedback |
| `/chatbot` | VerifyBot, embedded |
| `/feedback` | User feedback (star rating + comment) |
| `/subscribe/[plan]` | Bank-transfer payment-proof upload |

### Admin (requires `role: "admin"` session)
`/admin` — overview + five tabs: Analytics, Moderation, Subscriptions, Feedback, Settings.

---

## Quota

Daily verification limits are enforced server-side based on the user's current subscription plan. Logic lives in `app/lib/quota.js`. Free tier: 10 text verifications / day, unlimited chat.

---

## Privacy posture

- Uploads are scoped to the user's account; not sold or shared.
- We don't train external models on uploaded content.
- Verdicts always show their sources so the user can verify the reasoning.

---

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Next.js dev server (Turbopack) on `:3000` |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `node scripts/seed-accounts.mjs` | Seed an admin + demo user in MongoDB |

---

## License

This is a private product repository. All rights reserved.
