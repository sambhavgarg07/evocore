# EVOCORE — Component Guide

## Main flow
- `App.jsx` — global state, navigation, quest/quiz state, and page routing.
- `main.jsx` — React entry point.
- `styles.css` — entry file that imports the design system in `styles/`: `tokens.css` (colors, type, spacing, light/dark themes), `base.css`, `components.css`, `shell.css`, `pages.css`, `public.css`.

## Pages
- `Landing.jsx` — public landing screen.
- `Auth.jsx` — login and signup UI + validation.
- `Onboarding.jsx` — 4-step student profile setup.
- `Home.jsx` — student dashboard.
- `Quests.jsx` — daily quest list.
- `Roadmap.jsx` — skill roadmap.
- `Levels.jsx` — XP and level progression (separate from Home).
- `Projects.jsx` — project progress.
- `Rewards.jsx` — coin/reward store.
- `Leaderboard.jsx` — student/university competition.
- `Resources.jsx` — learning resources.
- `Settings.jsx` — profile/settings.

## Components
- `Sidebar.jsx` — app navigation.
- `Stats.jsx` — XP, level and progress cards.
- `QuizModal.jsx` — quiz interaction.
- `CodingModal.jsx` — coding practice interaction.
- `NavControls.jsx` — previous/next navigation.
- `Logo.jsx` — EVOCORE brand mark.

## Shared UI (design system)
- `Icon.jsx` — one place mapping icon names to `lucide-react`.
- `Panel`, `StatCard`, `Badge`, `ProgressBar`, `ProgressRing`, `Avatar`, `EmptyState`, `PageHeader`, `Button`, `TextField`, `ThemeToggle`, `ChoiceGroup`.
- `Modal.jsx` — accessible overlay (focus trap, Esc, exit animation); used by `QuizModal` and `CodingModal`.
- `Topbar.jsx` — breadcrumb, history arrows, quest search, theme toggle, notifications, coins.
- `ActivityChart.jsx` — weekly XP bar chart for the dashboard.

## Utilities
- `utils/format.js` — reward/progress parsing and greeting helpers.

## Data
- `data/projectData.js` — demo quest content (titles, questions), universities, branches, specializations and medical courses. Rewards and answer keys are *not* here: they live in the database.

The code is intentionally kept separated so each team member can open one feature and explain its UI, state and event handlers independently.

## Evo chatbot (Gemini)
- `components/ChatBot.jsx` — floating launcher + chat panel inside the dashboard shell; builds Evo's system prompt from the student's name, level, XP, coins and current page (never the password).
- `components/ChatMarkdown.jsx` — small safe markdown renderer (lists, bold, inline/fenced code) for model replies.
- `hooks/useGeminiChat.js` — custom hook: messages, streaming, stop, retry, clear, API-key state; history saved to `localStorage` (`evocore-chat`).
- `services/gemini.js` — `streamChat()` calls `streamGenerateContent` (SSE) on the Gemini REST API and maps errors to friendly messages.
- `styles/chatbot.css` — panel styling using the shared design tokens (light/dark).
- Setup: copy `.env.example` to `.env` and set `VITE_GEMINI_API_KEY`, or paste a key in the chat panel (kept in `localStorage`).

## XP system (API + database)
XP, coins, levels, ranks, rewards and the leaderboard are stored and calculated on the server; the React app only displays what the API returns.
- `server/` — Express + SQLite (`better-sqlite3`). Run it with `npm run server` (port 3001); `npm run dev` proxies `/api` to it (`vite.config.js`).
  - `seedData.js` — activity catalog (XP/coin rewards, quiz answer keys), rank table, reward store, demo leaderboard. Re-applied on start.
  - `db.js` — schema. `xp_events` is the ledger: totals are `SUM`s, and `UNIQUE(user_id, source, ref_id)` makes awards and redemptions idempotent.
  - `services/progress.js` — level maths, weekly chart, streak (settings `xp_per_level`, `quiz_pass_ratio` and the `ranks` table are read from the DB).
  - `routes/` — `auth.js`, `xp.js`, `rewards.js`, `admin.js`. `api.test.js` — `npm run test:server`.
- `services/api.js` — fetch wrapper (`ApiError`, in-memory session token).
- `state/store.js` — `progress` slice with async thunks (`fetchProgress`, `fetchActivities`, `submitActivity`, `fetchRewards`, `redeemReward`) and loading / error status.
- `hooks/useProgress.js` — read-only view of the API data for components.
- `components/LoadError.jsx` — retryable error notice.

### Endpoints (all under `/api`, `Authorization: Bearer <token>` except session/health)
| Method | Path | Purpose |
|---|---|---|
| POST | `/session` | Start a session for an email, returns `{ token, user }` |
| PUT | `/me/profile` | Save name / university |
| GET | `/xp/me` | XP, coins, level, rank, level progress, weekly XP, streak, recent awards |
| GET | `/xp/history` | Ledger of XP / coin changes |
| GET | `/activities` | Catalog with server-side rewards and completion flags |
| POST | `/xp/award` | Complete an activity (`{ activityId, answers }` or `{ activityId, code }`); server grades and pays once |
| GET | `/rewards` · POST `/rewards/:id/redeem` | Reward store and redemption (`{ requestId }` makes it idempotent) |
| GET | `/leaderboard?scope=students\|universities` | Rankings from stored XP |
| POST | `/admin/xp/adjust` | Manual correction, needs `ADMIN_KEY` + `X-Admin-Key` header |
