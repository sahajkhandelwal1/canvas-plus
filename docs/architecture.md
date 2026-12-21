# Architecture

Canvas Plus has two parts: a single-page React app and a thin Python API. This page covers how they fit together and the main design decisions.

## Overview

```mermaid
sequenceDiagram
  participant U as Student (browser)
  participant V as Vercel
  participant A as Flask API (Render)
  participant C as Canvas LMS
  U->>V: Load app (static assets)
  U->>V: POST /api/... (token + school URL)
  V->>A: Rewrite to API
  A->>C: Paginated REST calls
  C-->>A: Courses, groups, submissions
  A-->>U: Compact JSON
  Note over U: Grades are calculated locally;<br/>what-if edits never leave the device
```

## Frontend

- **App shell.** It handles login state, course navigation and preferences. The views are Dashboard, Gradebook, Assignments, Calendar, Notes and Preferences.
- **Request layer.** There's one client per login. Concurrent requests for the same resource share a single promise, and successful results are reused for 60 seconds. Partial results are never cached. Signing out aborts everything in flight.
- **Prefetching.** Hovering over a course starts loading its gradebook, so it usually appears instantly when clicked.
- **Grade engine.** It applies Canvas's weighting rules locally: weighted assignment groups, drop-lowest and drop-highest rules, and a points-only fallback. What-if edits rerun the calculation on every keystroke.
- **Loading states.** Skeleton screens use accessible progress announcements, a timeout and a retry button.
- **Local data.** Notes, personal events, course customisations and themes are stored per user in browser storage.

## Backend

- **Stateless proxy.** The API holds no database or sessions, and it doesn't keep tokens after a request finishes.
- **Compact payloads.** Canvas responses are reduced to the fields the UI uses, which keeps responses small.
- **Agenda endpoint.** The dashboard sends its course list once. For each course, the API reads one paginated submissions stream and splits it into upcoming and overdue work.
- **Concurrency.** Gunicorn runs with threads, so course requests can proceed while the agenda loads.

## Deployment

- The frontend is built with Vite and served by Vercel. `/api/*` is rewritten to the Render service.
- The API runs on Render under Gunicorn.
- Rollouts happen in phases. The frontend falls back to older endpoints if it reaches a previous API version.

## Testing

- Frontend: unit tests for the grade engine, the calendar, the request client and the gradebook scenarios.
- Backend: endpoint tests against recorded fixtures, plus a dashboard benchmark script.
- No test needs a live Canvas login.
