# SwiftParcel Frontend (React + Vite)

Regional courier booking and tracking platform built with React, React Router, and Vite.

## Environment Setup

Copy `.env.example` to `.env` and ensure `VITE_API_URL` points to the Express backend:

```env
VITE_API_URL=http://localhost:5000
```

## Scripts

```bash
npm install
npm run dev
npm run lint
npm run build
```

## Lazy Loading Performance Evidence (Task 2)

`AgentPanel` (`src/pages/AgentPanel.jsx`) is loaded on demand with `React.lazy` and `Suspense` (`fallback="Loading agent tools…"`).

### Main JS Bundle Comparison (`npm run build`)

| Build Mode | Main JS Bundle (`dist/assets/index-*.js`) | Separate `AgentPanel` Chunk |
| --- | --- | --- |
| Before lazy loading (eager import) | 276.50 kB (gzip: 86.85 kB) | None (bundled into main JS) |
| After lazy loading (`React.lazy` + `Suspense`) | 277.57 kB (gzip: 87.39 kB) | `dist/assets/AgentPanel-BXhDd4xu.js` — 0.79 kB (gzip: 0.42 kB) |

> **Note on Vite output:** Vite adds a ~1.07 kB dynamic-import preload helper (`__vitePreload`) to the main entry bundle when code splitting is enabled, while isolating `AgentPanel` into its own async chunk (`AgentPanel-*.js`) so it is never downloaded until an authenticated `agent` navigates to `/agent`.
