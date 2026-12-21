# Canvas Plus

**A faster, friendlier front end for Canvas LMS: live grades, a what-if gradebook, and one agenda for every class.**

🔗 **Live:** [usecanvascalc.com](https://usecanvascalc.com) · **Try the demo (no login):** [usecanvascalc.com/?demo](https://usecanvascalc.com/?demo) · **About:** [about.usecanvascalc.com](https://about.usecanvascalc.com)

![Canvas Plus dashboard](assets/dashboard.png)

> This is a public showcase repo. The production source code is private. It contains no application code. It holds a description of the product, how it's built, and a short sample of the code style.

---

## What it does

Students connect their school's Canvas account. Canvas Plus then shows:

- **Course dashboard:** every course with its current percentage and letter grade. You can reorder, rename and add icons to courses.
- **What-if gradebook:** test new scores, drop assignments, change category weights and add hypothetical assignments. You see the effect on your grade right away. Edits stay in your browser and never change anything in Canvas.
- **Unified agenda:** upcoming and overdue work from all courses in one list, with a "Due today" view.
- **Calendar:** a month grid and agenda, filtered by course, with personal assignments and events next to the Canvas ones.
- **Notes:** quick notes you can pin to the sidebar.
- **Themes and dark mode:** personal preferences, saved per user.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, Vite, dnd-kit (drag and drop), lucide icons |
| Backend | Python, Flask, Gunicorn |
| Hosting | Vercel (frontend + `/api` rewrite), Render (API) |
| Data | Canvas LMS REST API. No database: user data stays in the browser |
| Testing | Node's built-in test runner (frontend), `unittest` (backend), fixture-based with no live Canvas needed |

## How it's built

See **[docs/architecture.md](docs/architecture.md)** for the full write-up. In short:

```mermaid
flowchart LR
  B[Browser<br/>React app] -- /api/* --> V[Vercel edge]
  V -- rewrite --> F[Flask API<br/>on Render]
  F -- paginated REST --> C[(School's<br/>Canvas LMS)]
  B -. what-if edits,<br/>notes, prefs .-> L[(Local<br/>storage)]
```

Highlights:

- **Privacy by design.** There's no database and no account system. The backend is a stateless proxy, and grade edits, notes and preferences never leave the device.
- **Perceived speed.** In-flight requests are shared, responses are cached for a short time, courses start loading when you hover over them, and skeleton screens include timeout and retry states.
- **One stream per course.** The agenda builds upcoming and overdue work from a single paginated submissions request per course instead of several separate calls.
- **Client-side grade engine.** Weighted categories, drop rules and points-only fallbacks are calculated in the browser, so what-if changes are instant.

## Code sample

[`snippets/request-cache.js`](snippets/request-cache.js) is a lightly simplified sample of the request layer, which shares in-flight requests and briefly caches results.

## Roadmap and feedback

Use the in-app **Feedback** button, or open an issue on this repo.

## License

© 2025–2026 Sahaj Khandelwal. **All rights reserved.** See [LICENSE](LICENSE). Canvas is a trademark of Instructure, Inc. Canvas Plus is an independent project and is not affiliated with Instructure.
