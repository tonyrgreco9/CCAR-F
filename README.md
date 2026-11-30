# Claude Cert Prep

Independent exam preparation for **Claude Certified Architect – Foundations (CCAR-F)**, with the
**Claude Certified Developer – Foundations** path as a companion. Not affiliated with or endorsed by
Anthropic. All questions are original practice items.

Runs entirely offline: no account, backend, API key, or model calls. Progress is stored in the
browser's localStorage.

## Run it

Live site: https://tonyrgreco9.github.io/CCAR-F/ (no install needed).

To run locally you need [Bun](https://bun.sh) ≥ 1.2 (the build uses Bun's built-in bundler and test runner).

```bash
bun run dev        # http://localhost:4317 — serves source with on-the-fly bundling
bun run build      # production bundle in dist/
bun run preview    # serve dist/ on http://localhost:4317
bun run check      # typecheck + content validation + unit tests + build
bun run build:single   # one self-contained HTML file in dist-single/ (GitHub Pages, or open from disk)
node e2e/walkthrough.mjs   # browser walkthrough (needs Playwright + Chromium; run after build)
```

The default port is 4317. `PORT=8080 bun run dev` changes it; if the port is taken, the server says so and exits.

## What's inside

Use the **exam dropdown** in the top bar to switch between the five Claude certifications, in program order:

| # | Exam | Guide used | Items | Study material | Practice bank |
| --- | --- | --- | --- | --- | --- |
| 1 | Associate – Foundations (CCAO-F) | v1.1, effective Dec 7, 2026 | 70 (60 scored) | 6 domain study guides, 21 objectives | 152 questions |
| 2 | Developer – Foundations (CCDV-F) | v1.1, effective Dec 7, 2026 | 70 (60 scored) | 8 domain study guides, 24 objectives + Developer path companion | 156 questions |
| 3 | Developer – Professional (CCDV-P) | v1.0, effective Nov 2026 | 70 (60 scored) | 8 domain study guides, 25 objectives | ~156 questions |
| 4 | Architect – Foundations (CCAR-F) | v1.1, effective Nov 2026 | 60 | 30 lessons, 6 case studies, 240 guide bullets mapped | 256 questions |
| 5 | Architect – Professional (CCAR-P) | v1.1, effective Dec 7, 2026 | 70 (60 scored) | 7 domain study guides, 39 objectives | ~154 questions |

Every exam has an overview with the official facts and blueprint, study material, practice by domain/objective with immediate feedback, timed full-length practice exams (answer elimination, flags, navigator, review, explain-my-mistake feedback), results by domain and objective, a Links page (official guides, courses, study guides, practice exams, YouTube videos) and a Coverage page. Practice exams for the 70-item exams use 70 scored items so pacing matches; the real exams include 10 unscored items.

## How exams are built

CCAR-F uses the scenario-combination builder below. The other exams have no scenario bank, so `buildWeightedForm` picks each domain's share of the 70 items (largest-remainder rounding of the official weights), preferring never-seen families, then the least recently seen; the first two forms for a new learner share no family.


`src/engine/builder.ts` runs a seeded min-cost-flow over (scenario × domain) cells:

- exactly 15 questions per scenario and the exact domain targets (±1 relaxation is recorded as a documented deviation; none occurs with the current bank);
- at most one member of a question family per form;
- never-seen families cost 0, previously seen families cost more the more recently they were seen;
- every scenario combination is solved and the one with the most fresh families wins, so the second exam is chosen from feasible combinations rather than at random.

Tests cover all 15 combinations, every possible first combination followed by a second form (zero family overlap), exhaustion and least-recently-seen reuse, and seeded reproduction.

## Architecture note: React port

The requested stack was React + TypeScript + Vite. The build environment could not reach the npm registry, so the UI runs on a small React-compatible runtime in `src/runtime/` (function components, `useState`/`useEffect`/`useRef`/`useMemo`, keyed diffing). Components use only APIs with identical React semantics. To port:

1. `npm create vite@latest` (react-ts) or add `react`, `react-dom`, `vite`, `@vitejs/plugin-react`.
2. Replace `from '@rt/index'` with `from 'react'`; set `"jsxImportSource": "react"` in tsconfig.
3. Replace `render(() => <App />, el)` in `src/main.tsx` with `createRoot(el).render(<App />)`, and have the store notify via `useSyncExternalStore`.
4. Swap `class=` for `className=` and `for=` for `htmlFor=` in JSX (the runtime accepts both).

The engine (`src/engine`), content (`src/content`), and tests do not depend on the UI runtime.

## Source status

Exam scope follows the official **Claude Certified Architect – Foundations Exam Guide v1.1 (effective November 2026)**: blueprint, 30 task statements, 240 Knowledge/Skills bullets, scenarios, exercises and sample questions. The Developer Foundations companion uses the public course landing pages; lesson content behind the Partner Academy login is not reproduced. Anthropic documentation pages could not be opened from the build environment, so version-sensitive product details carry dated notes. See [docs/COVERAGE.md](docs/COVERAGE.md) and the in-app **Coverage** page.

## Learner data

Data lives under the `ccarf-prep` localStorage key with a schema version. `migrate()` in `src/engine/storage.ts` only adds defaults or reshapes; it never drops progress. Stable question IDs mean bank updates keep history. Use **About → Export my progress** to back up.
