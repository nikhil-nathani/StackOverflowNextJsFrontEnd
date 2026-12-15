# Stack Overflow Clone (front end)

A Q&A forum modeled on Stack Overflow, built with Next.js. You can:

- Browse questions, sort them by votes, views or date, and filter by tag
- Open a question to read its answers and comments
- Sign up and log in (JWT, stored in localStorage)
- Ask questions with tags, post answers and comments
- Upvote and downvote questions and answers, and delete your own posts

The tags and users pages are still placeholders.

This repo is the front end only. It talks to a separate REST API: `http://localhost:8080/api` in development, and `https://$SITE_NAME/api` in production.

## Stack

- Next.js 16 (Pages Router) and React 19
- Formik and Yup for forms, Axios for API calls
- CSS Modules, with PostCSS for nesting and custom media queries
- ESLint 9 (flat config, `eslint-config-next`) and Prettier

## Running it

Needs Node 20 or newer, and the API running on port 8080 for data to show up.

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build
npm start
```

For a production build, set `SITE_NAME` to the host that serves the API (e.g. `SITE_NAME=api.example.com`).

## 2026 update

Upgraded from the original 2022 version (Next.js 9, React 16) to Next.js 16 and React 19, with current versions of the other dependencies.
