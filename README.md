# SwiftParcel — Courier & Parcel Management System

Full-stack MERN application built for the Advanced Web Development Frameworks practical examination.

## Tech Stack
- **Frontend:** React 19, Vite 6, Tailwind CSS v4, React Router DOM, Lucide React
- **Backend:** Node.js, Express.js
- **Database:** MongoDB + Mongoose
- **Authentication:** JWT (`1h` expiry) + `bcryptjs`

---

## Quick Start

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run seed:hubs
npm start
```
Backend runs on `http://localhost:5000` (health check: `GET /api/health`).

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

---

## REST API Endpoints (`/api/v1`)

| Group | Method & Path | Access | Description |
|-------|---------------|--------|-------------|
| Auth | `POST /auth/register` | Public | Register user (always assigned `customer` role) |
| Auth | `POST /auth/login` | Public | Authenticate user and issue 1h JWT |
| Hubs | `GET /hubs` | Public | List dispatch hubs |
| Hubs | `PATCH /hubs/:id` | Admin | Update hub operational status or details |
| Parcels | `POST /parcels` | Authenticated | Book parcel (server-computed charge & `SP...` tracking ID) |
| Parcels | `GET /parcels/my` | Authenticated | List logged-in customer's parcels (newest first, hub populated) |
| Parcels | `PATCH /parcels/:id/cancel` | Authenticated | Cancel parcel (only when status is `booked`) |
| Parcels | `PATCH /parcels/:id/status` | Agent / Admin | Forward-only status transition (`booked → in-transit → out-for-delivery → delivered`) |

---

## Code Splitting & Lazy Loading (`AgentPanel`)

`AgentPanel` is loaded dynamically in [App.jsx](frontend/src/App.jsx) using `React.lazy()` and `<Suspense>` so customers do not download agent operations code during initial page load:

```jsx
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

<Suspense fallback={<LoadingSpinner label="Loading agent tools..." />}>
  <AgentPanel />
</Suspense>
```

### Actual `npm run build` Measurements

#### 1. Before Lazy Loading (Eager Import)
```text
dist/index.html                   0.43 kB │ gzip:  0.29 kB
dist/assets/index-DlMVyuT8.css   21.49 kB │ gzip:  5.01 kB
dist/assets/index-unyA68xb.js   303.70 kB │ gzip: 94.33 kB
✓ built in 4.93s
```

#### 2. After Lazy Loading (`React.lazy` + `Suspense`)
```text
dist/index.html                       0.43 kB │ gzip:  0.29 kB
dist/assets/index-DlMVyuT8.css       21.49 kB │ gzip:  5.01 kB
dist/assets/AgentPanel-BzlJbL0f.js    7.24 kB │ gzip:  2.37 kB
dist/assets/index-Dl0v5Y7l.js       297.93 kB │ gzip: 93.57 kB
✓ built in 6.98s
```

| Metric | Before Lazy Loading | After Lazy Loading | Difference |
|--------|---------------------|--------------------|------------|
| Main JS Bundle | `303.70 kB` (`94.33 kB` gzip) | `297.93 kB` (`93.57 kB` gzip) | `-5.77 kB` (`-0.76 kB` gzip) |
| Separate `AgentPanel` Chunk | None (bundled in main) | `AgentPanel-BzlJbL0f.js` (`7.24 kB` / `2.37 kB` gzip) | Split into on-demand chunk |

---

## Verifying Lazy Loading in Chrome DevTools

1. Build and serve the production bundle locally:
   ```bash
   cd frontend
   npm run build
   npm run preview
   ```
2. Open the preview URL (typically `http://localhost:4173`) in Google Chrome.
3. Open **Chrome DevTools** (`F12` or `Ctrl+Shift+I`) and select the **Network** tab.
4. Filter by **JS** and check **Disable cache**.
5. Reload `/` (or log in as an `agent` and land on `/my-parcels` first, or open `/book`):
   - Observe that only `index-*.js` is downloaded.
   - `AgentPanel-*.js` is **not** present in the Network list.
6. Optionally switch network throttling to **Slow 3G** so the `<Suspense>` fallback (`"Loading agent tools..."`) is clearly visible during transition.
7. Click **Agent Panel** in the sidebar (navigating to `/agent`):
   - Watch a new network request appear on demand for `AgentPanel-BzlJbL0f.js` (`200 OK`, `7.24 kB` transferred/decoded).
   - While the chunk downloads, `"Loading agent tools..."` renders briefly before `AgentPanel` mounts.
