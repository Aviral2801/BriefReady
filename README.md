# BriefReady MVP

A fast, judge-ready MVP for turning vague client requests into structured project requirements.

## Run locally

1. Install Node.js 20+.
2. Open this folder in VS Code.
3. Run:

```bash
npm install
npm run dev
```

4. Open http://localhost:3000

## Optional live AI

The app works without an API key using its built-in demo analyzer. To enable Gemini:

1. Copy `.env.example` to `.env.local`.
2. Add your Gemini API key as `GEMINI_API_KEY=your_key_here`.
3. Restart `npm run dev`.

The API route falls back to the demo analyzer if the AI provider is unavailable.

## Deploy

Push the folder to GitHub and import the repository into Vercel. Add `GEMINI_API_KEY` under Vercel project environment variables if using live AI. The app can also run without it.

## Important demo note

Without `GEMINI_API_KEY`, analysis is rule-based demo analysis, not an LLM. Do not describe it as live AI in the judging demo unless the API key is configured and verified. The readiness score is a heuristic completeness indicator, not a prediction of project success.
