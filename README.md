# The Prompt Lab — AI Prompt Generator

Mobile-first React + Vite app that generates tailored AI prompts from an uploaded image.

## Tech Stack

- **React 18** + **Vite 5**
- **@tanstack/react-query v5** for data fetching
- **Netlify Functions** (serverless) for the API
- **Groq API** (LLaMA) for prompt generation

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy env and add your Groq key
cp .env.example .env
# Edit .env and set GROQ_API_KEY=...

# 3. Run local dev with Netlify CLI (functions + Vite)
npx netlify dev

# 4. Or run just Vite (no functions)
npm run dev

# 5. Build for production
npm run build
```

## Project Structure

```
src/
  main.jsx          — entry point, QueryClient setup
  App.jsx           — root component, view routing
  index.css         — design tokens + all component styles
  api/
    hooks.js        — React Query hooks (useGenerate, useHistory, …)
  data/
    tools.js        — IMAGE_TOOLS, VIDEO_TOOLS lists
  components/
    HomeView.jsx    — upload + tool selection + generate
    HistoryView.jsx — prompt history with stats
    ResultView.jsx  — generated prompt display + copy actions
    SettingsView.jsx
    BottomNav.jsx
    ToolIcon.jsx    — SVG brand icons for each AI tool
netlify/
  functions/
    generate.js     — POST /api/generate → Groq API call
    api-history.js  — GET/POST/DELETE/PATCH /api/history
```

## Netlify Deploy

Set `GROQ_API_KEY` in **Site Settings → Environment Variables** on Netlify.

The `netlify.toml` already wires up redirects so `/api/*` routes to the functions.

## Bugs Fixed (vs. original build)

1. **Cronologia white screen** — stats API always returns `byMode: { image, video }`;
   `HistoryView` also safely accesses the field with a fallback.
2. **Tool selection crash** — defensive null-check on items before mapping.
