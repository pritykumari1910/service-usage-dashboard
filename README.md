# Service Usage Analytics Dashboard

A full-stack service usage dashboard built with React, Vite, Node.js, Express, and Recharts.

## Prerequisites

- Node.js 18 or newer
- npm

## Install dependencies

From the project root:

```powershell
npm install
```

## Run frontend and backend together

Use the single development command:

```powershell
npm run dev
```

This starts:

- Express API: `http://localhost:3000`
- Vite frontend: `http://localhost:5173`

Open the frontend at [http://localhost:5173](http://localhost:5173). Vite proxies `/api` requests to the Express server on port 3000.

Press `Ctrl+C` to stop both processes.

## Deploy frontend to Vercel and backend to Render

The deployed frontend must call the Render API instead of using the local Vite proxy.

### Render backend

Use the project root as the Render service root. Configure:

- Build command: `npm install`
- Start command: `npm start`
- Environment variable: `FRONTEND_ORIGIN=https://service-usage-dashboard-dusky.vercel.app`

Render provides the `PORT` environment variable automatically. The Express server uses it.

### Vercel frontend

Use the project root as the Vercel project root. Configure:

- Framework preset: `Vite`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL=https://service-usage-dashboard-3o4y.onrender.com`

After adding or changing `VITE_API_URL`, redeploy the Vercel project because Vite embeds `VITE_*` variables during the build.

## Run services separately

Backend only:

```powershell
npm start
```

Frontend only:

```powershell
npm run dev:client
```

When running the frontend separately, the backend should also be running on port 3000 so the Vite API proxy can resolve requests.

## Production build

Build the frontend with:

```powershell
npm run build
```

The compiled frontend is written to `dist/`.

## Run automated tests

Run the backend data-processing and API tests with:

```powershell
npm test
```

The suite covers exact duplicate removal, service normalization, missing P95 handling, negative cost warnings, error-rate calculations, service filtering, and invalid filter responses.

## API endpoints

- `GET /api/usage`
- `GET /api/usage?service=search`
- `GET /api/services`
- `GET /api/usage/summary`
- `GET /api/usage/summary?service=search`

The backend reads `data/service-usage.json` without modifying it. Exact duplicates are excluded from calculations, while conflicting records are retained and exposed as data quality warnings.

### Data-quality decisions

- Exact duplicate rows are removed from API calculations and reported as `exact_duplicates_removed` warnings.
- Records with the same normalized service and date but different values are all retained and reported as conflicts.
- Service names are lowercased for filtering and service aggregation; the original record values remain available in the usage response.
- `null` P95 values are retained in the table but excluded from average latency calculations.
- Negative costs are retained as provided and surfaced as warnings rather than silently corrected.

The dashboard also derives Operational Insights by comparing the earlier and later halves of the selected records for each service. It flags P95 latency or error-rate increases greater than 10%.

## Project structure

```text
client/                 React + Vite frontend
  src/components/       Dashboard UI components
  src/utils/            Client-side filtering and chart calculations
src/                    Express backend
  controllers/          HTTP request handlers
  middleware/           Error handling
  routes/               API routes
  services/             Dataset processing and KPI calculations
data/                   Source JSON dataset
vite.config.js          Vite server and API proxy configuration
```
