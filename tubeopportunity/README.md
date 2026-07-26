# TubeOpportunity

TubeOpportunity is a small MVP tool that analyzes any public YouTube channel and produces a
competitor breakdown: channel overview, viral video patterns, topic clusters, title patterns,
duration and upload analysis, and ten data-backed content opportunities.

It has no login, no database, and no payments. All analysis is generated on demand from the
YouTube Data API v3 and the Gemini API. The last 5 analyses are saved locally in your browser
(`localStorage`) so you can revisit them.

## Project overview

- **Frontend**: React + Vite + TypeScript + Tailwind CSS, four pages (Home, Analyze, Results,
  Recent Analyses).
- **Backend**: Node.js + Express + TypeScript, a single `POST /api/analyze-channel` endpoint plus
  a health check.
- **Data sources**: YouTube Data API v3 for public channel/video data, Gemini API for niche
  detection, topic grouping, title-pattern analysis, and opportunity generation.
- **Storage**: none server-side. The frontend saves up to 5 recent analyses in the browser's
  `localStorage`. No API keys are ever stored in the browser.

## Requirements

- Node.js 18 or newer
- npm 9 or newer
- A YouTube Data API v3 key (from Google Cloud Console)
- A Gemini API key (from Google AI Studio)

## Folder structure

```
tubeopportunity/
  backend/
    src/
      config/        environment variable loading and validation
      middleware/     central error handler
      routes/         health and analyze-channel routes
      services/       YouTube API client, Gemini client, metrics calculations
      types.ts
      index.ts        Express app entry point
    .env.example
    package.json
    tsconfig.json
  frontend/
    src/
      components/     Layout and results dashboard components
      lib/             API client, localStorage helper, formatting helpers
      pages/           Home, Analyze, Results, RecentAnalyses
      App.tsx
      main.tsx
    .env.example
    package.json
    tsconfig.json
  README.md
```

The two folders are fully independent. There is no monorepo tooling, workspace config, or shared
package — install and run each one on its own.

## Environment setup

### 1. Create your `.env` files

Backend:

```
cd backend
cp .env.example .env
```

Then edit `backend/.env` and fill in your real keys:

```
YOUTUBE_API_KEY=your_real_youtube_api_key
GEMINI_API_KEY=your_real_gemini_api_key
PORT=8000
FRONTEND_URL=http://localhost:5173
```

Frontend:

```
cd frontend
cp .env.example .env
```

`frontend/.env` only needs the backend URL:

```
VITE_API_URL=http://localhost:8000
```

Both `.env` files are already listed in their respective `.gitignore` files, so real keys will
never be committed.

### 2. Get a YouTube Data API v3 key

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a project (or select an existing one).
3. Enable the **YouTube Data API v3** under "APIs & Services" → "Library".
4. Create an API key under "APIs & Services" → "Credentials".
5. (Recommended) Restrict the key to the YouTube Data API v3.

### 3. Get a Gemini API key

1. Go to [Google AI Studio](https://aistudio.google.com/).
2. Create an API key.

## Backend installation and run

```
cd backend
npm install
npm run dev
```

This starts the API on `http://localhost:8000` (or the `PORT` you set) with hot reload.

For a production-style run:

```
npm run build
npm start
```

## Frontend installation and run

In a separate terminal:

```
cd frontend
npm install
npm run dev
```

This starts the app on `http://localhost:5173`. Open it in your browser.

For a production-style run:

```
npm run build
npm run preview
```

## How to test with a public YouTube channel

1. With both servers running, open `http://localhost:5173`.
2. Click **Analyze a Channel**.
3. Paste any public channel reference, for example:
   - `https://youtube.com/@mkbhd`
   - `@mkbhd`
   - `https://youtube.com/channel/UCBJycsmduvYEL83R_U4JriQ`
4. Choose 25 or 50 recent videos.
5. Click **Analyze Channel** and wait for the loading steps to finish.
6. Review the full dashboard: channel overview, niche analysis, top 10 videos, topic breakdown,
   title patterns, duration analysis, upload analysis, and 10 content opportunities.
7. Visit **Recent Analyses** to reopen, delete, or clear saved results.

If a channel uses an unsupported custom URL format (for example an old `/c/` or `/user/` URL),
the app will show a clear error instead of crashing — paste the channel's `@handle` or
`youtube.com/channel/CHANNEL_ID` link instead.

## Deployment

### Frontend on Vercel

1. Push the `frontend/` folder to a Git repository (or the whole project — Vercel lets you set a
   root directory).
2. In Vercel, create a new project and set the **root directory** to `frontend`.
3. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
4. Add an environment variable:
   - `VITE_API_URL` = the public URL of your deployed backend (e.g. `https://your-backend.onrender.com`)
5. Deploy.

### Backend on Render

1. Push the `backend/` folder to a Git repository (or the whole project — Render lets you set a
   root directory).
2. In Render, create a new **Web Service** and point it at your repo with root directory `backend`.
3. Build command: `npm install && npm run build`. Start command: `npm start`.
4. Add environment variables:
   - `YOUTUBE_API_KEY`
   - `GEMINI_API_KEY`
   - `PORT` (Render sets this automatically for you — you can omit it)
   - `FRONTEND_URL` = the public URL of your deployed frontend (e.g. `https://your-app.vercel.app`)
5. Deploy.

### Environment variables needed in production

Backend:
- `YOUTUBE_API_KEY`
- `GEMINI_API_KEY`
- `FRONTEND_URL` — must exactly match your deployed frontend's origin, since it is used for CORS.
- `PORT` — usually provided by the host automatically.

Frontend:
- `VITE_API_URL` — must point at your deployed backend's public URL.

## Common errors and fixes

**"Missing required environment variable: YOUTUBE_API_KEY" (backend won't start)**
Your `backend/.env` is missing or incomplete. Copy `.env.example` to `.env` and fill in both API
keys.

**"Could not reach the server" in the frontend**
The backend isn't running, or `VITE_API_URL` in `frontend/.env` doesn't match the backend's
actual address/port. Restart the frontend dev server after changing `.env` — Vite only reads env
files on startup.

**CORS error in the browser console**
`FRONTEND_URL` in `backend/.env` doesn't match the origin the frontend is actually served from.
Update it and restart the backend.

**"YouTube API quota exceeded" / HTTP 429**
Your YouTube Data API v3 key has hit its daily quota. Wait for the quota to reset or use a
different key/project.

**"We could not find a public YouTube channel for this input" / HTTP 404**
The channel doesn't exist, is private, or the handle/ID was mistyped. Double check the link on
YouTube itself.

**"This channel link or handle is not supported" / HTTP 400**
An unsupported custom URL format was used (e.g. `/c/somename` or `/user/somename`). Use the
channel's `@handle` or its `/channel/CHANNEL_ID` URL instead.

**"AI analysis could not be generated for this channel"**
The Gemini API call failed or returned data that didn't match the expected structure. Channel
data and video metrics are still shown; the niche, topic, title-pattern and opportunity sections
are simply empty for that run. Check that `GEMINI_API_KEY` is valid and try again.

**TypeScript build errors after cloning**
Make sure you ran `npm install` inside both `backend/` and `frontend/` separately before running
`npm run build` — there is no shared `node_modules`.
