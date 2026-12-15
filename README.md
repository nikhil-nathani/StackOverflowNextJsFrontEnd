# Heap: a Stack Overflow-style Q&A front end

**Live demo: [nikhil-nathani.github.io/StackOverflowNextJsFrontEnd](https://nikhil-nathani.github.io/StackOverflowNextJsFrontEnd/)** (runs on demo data in your browser, no sign-up needed)

The front end of a Q&A forum for developers, built with Next.js and React. You can:

- Browse questions, sort them by date, votes or views, filter by tag, and search
- Read a question with its answers and comments, with syntax-highlighted code
- Sign up and log in (JWT, stored in localStorage)
- Ask a question with a live Markdown preview, answer, comment and vote
- Browse tags and users, and open a user's profile

![Question list](docs/screenshots/home-1440.png)

![Question page with highlighted code](docs/screenshots/question-1440.png)

![Asking a question with the live preview](docs/screenshots/ask-1440.png)

More screenshots, including 390px mobile and the light theme, are in [`docs/screenshots`](docs/screenshots).

## Demo mode

The app talks to a separate REST API (`http://localhost:8080/api` in development, `https://$SITE_NAME/api` in production). When that API isn't reachable, or no API is configured, it switches to demo mode:

- A mock at the API-client boundary (a custom axios adapter in `util/demo`) answers the same routes as the real API, using fictional seed data: 17 questions, 12 users, answers, comments and votes.
- Asking, answering, commenting and voting all work. Changes are kept in localStorage, so they survive a reload.
- A "Demo data" badge in the header says why demo mode is on and can reset the data.

Set `NEXT_PUBLIC_DEMO=1` to force demo mode.

The UI is in English. Dates and numbers follow the visitor's regional conventions through `Intl` (for example, day-month order and 24-hour time for a German browser).

## Running it

Needs Node 20 or newer.

```bash
npm install
npm run dev          # http://localhost:3000, demo data unless the API runs on :8080
npm run lint
npm run build
npm start
```

For a production build against a real API, set `SITE_NAME` to the host that serves it (e.g. `SITE_NAME=api.example.com`).

### GitHub Pages

`npm run build:pages` writes a static export to `out/`, served from `/StackOverflowNextJsFrontEnd` with demo mode always on. Seed questions and users are pre-rendered. Pages created in the browser later are rendered by `404.html`, so deep links and reloads work on static hosting. `.github/workflows/pages.yml` builds and deploys it on every push to `master` (the repository's Pages source needs to be set to GitHub Actions).

## Stack

- Next.js 16 (Pages Router) and React 19, CSS Modules with PostCSS
- Formik and Yup for forms, axios for API calls
- react-markdown with highlight.js (core plus a dozen languages) for posts
- Geist, Geist Mono and Newsreader via `next/font`, dark and light themes
- ESLint 9 (flat config, `eslint-config-next`) and Prettier

## 2026 update

Upgraded from the original 2022 version (Next.js 9, React 16) to Next.js 16 and React 19. Then redesigned: a new visual identity in dark and light, Markdown with highlighted code, a live preview when asking, real tags and users pages, and a demo mode so the app works without its backend, including on GitHub Pages.
