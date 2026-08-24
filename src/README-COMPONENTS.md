# EVОCORE — Source Code Map

The project is intentionally split so each feature can be explained independently in a college presentation.

## Pages
- `pages/Landing.jsx` — landing/marketing screen and entry buttons.
- `pages/Auth.jsx` — login and sign-up UI + validation.
- `pages/Onboarding.jsx` — four-step student profile setup.
- `pages/Home.jsx` — main dashboard/home screen.
- `pages/Quests.jsx` — daily quests and quiz hub entry.
- `pages/Roadmap.jsx` — learning roadmap.
- `pages/Rewards.jsx` — rewards store.
- `pages/Leaderboard.jsx` — university leaderboard.
- `pages/Projects.jsx` — project progress cards.
- `pages/Resources.jsx` — learning resources.
- `pages/Settings.jsx` — profile and learning preferences.

## Components
- `components/Logo.jsx` — reusable EVОCORE logo.
- `components/Sidebar.jsx` — app sidebar navigation.
- `components/Stats.jsx` — dashboard XP/level/streak stats.
- `components/NavControls.jsx` — reusable previous/next arrow controls.
- `components/QuizModal.jsx` — quiz question and result modal.
- `components/CodingModal.jsx` — coding practice modal.

## Data
- `data/projectData.js` — quests, universities, branches and specializations.

## App flow
`main.jsx` → `App.jsx` → page components → reusable components/data.

The UI and feature behavior are kept consistent with the supplied project; the main change here is source-code organization for readability and presentation.
