# Creator Commerce — Contract Review Tool

An AI-powered contract review tool built for influencers and creators. Upload or paste a brand deal, sponsorship, licensing agreement, or any creator-economy contract and get an instant plain-English negotiation brief: what to fix urgently, what to push back on, what's acceptable, and creator-friendly rewrites of every problematic clause.

---

## What it does

1. **Upload or paste** a `.docx` or `.txt` contract file (`.docx` is parsed client-side using mammoth — no file is stored on the server).
2. **Select your context** — deal type and your role in the deal.
3. **Run Review** — the app calls the Anthropic API and returns a structured brief with:
   - An overall verdict
   - **Must Fix** issues (red) with verbatim clause references and suggested fixes
   - **Should Fix** issues (orange) with the same detail
   - **Acceptable** terms (green) that are already creator-friendly
4. **Generate Redlines** — sends the flagged issues back to the AI, which rewrites each problematic clause in creator-friendly language a brand would realistically accept. Results show the original (struck through) alongside the rewrite.
5. **Copy all redlines** to the clipboard for use in negotiation emails.

---

## Running locally

### Prerequisites

- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com/)

### Steps

```bash
# 1. Clone the repo
git clone <repo-url>
cd creator-commerce

# 2. Install dependencies
npm install

# 3. Add your API key
cp .env.example .env.local
# Edit .env.local and set ANTHROPIC_API_KEY=your_actual_key

# 4. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deploying to Vercel

1. Push the repo to GitHub.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import the repository.
3. In the project settings, go to **Settings → Environment Variables** and add:
   ```
   ANTHROPIC_API_KEY = your_actual_key
   ```
4. Click **Deploy**. Vercel auto-detects Next.js and configures everything else.

> **Important:** never commit `.env.local` or any file containing your API key. The `.gitignore` already excludes it.

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS |
| Font | DM Sans (Google Fonts) |
| AI | Anthropic Claude (`claude-sonnet-4-20250514`) |
| DOCX parsing | mammoth (browser-side, no server upload) |

---

## Project structure

```
app/
  layout.tsx          — root layout, DM Sans font
  page.tsx            — two-panel UI (upload + results)
  globals.css         — Tailwind base + custom styles
  api/
    parse/route.ts    — server-side file text extraction (unused by default page; available for direct API use)
    review/route.ts   — contract analysis via Anthropic API
    redline/route.ts  — clause rewriting via Anthropic API
lib/
  types.ts            — shared TypeScript interfaces
```

---

## Disclaimer

Creator Commerce is an AI-powered tool and does not constitute legal advice. Always consult a qualified attorney before signing any contract.
