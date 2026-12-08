# AeroOps Fleet Control

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Use `npm run build` for a production build, `npm run lint` for static checks, and `npm test` for the focused component tests.

## Problem

AeroOps is a small fleet control workspace for an airline operations controller. The controller needs to quickly identify grounded aircraft, scan the fleet by status and base, open an aircraft record, and release an aircraft to service after maintenance work is complete.

## Primary user

The intended user is a fleet operations or maintenance controller working in an operations center. Their decisions are time-sensitive and depend on status, location, next flight, maintenance condition, and open work.

## Features

- Fleet KPI summary for available, maintenance, and AOG aircraft
- Search across tail number, model, ID, and route
- Status and base filters
- Sorting and a fleet-status breakdown derived from the aircraft records
- Responsive desktop table and mobile card list
- Aircraft detail view with status, metrics, and a maintenance summary
- Confirmed release-to-service action with optimistic UI updates
- Loading, error, and empty states
- Simulated network latency and a "Demo load failure" control to exercise retry

## Architecture

- `src/features` contains the dashboard and aircraft detail workflows.
- `src/components` contains UI shared across workflows, such as the status badge.
- `src/hooks/useAircraft.js` owns fleet loading and release state.
- `src/api/simulatedApi.js` provides a small asynchronous data boundary.
- `src/data/aircraft.js` supplies realistic local mock records.
- `src/test` contains focused React Testing Library tests.

This structure separates route-level screens, domain data, async behavior, and stateful orchestration. It keeps a central service boundary so a real REST API can replace the simulator without changing the screens.

## Technical decisions

- **Vite and React:** Fast local setup and a clear component model.
- **JavaScript:** Matches the exercise requirement and avoids extra setup overhead for a 3–4 hour implementation.
- **Tailwind CSS:** Provides a consistent, responsive design system with less custom CSS and makes small-screen behavior explicit.
- **React Router:** Gives aircraft details a shareable route and a clear navigation pattern.
- **Custom hook and local state:** No global store is needed for one fleet list and one detail workflow.
- **Optimistic state update:** The release action updates the UI immediately, while the simulated API confirms the operation. The hook retains previous data for rollback.

## Assumptions and tradeoffs

- Mock data is sufficient because the exercise does not require a backend.
- Client-side filtering and sorting are appropriate for a small fleet.
- This is a fictional demo. A release only changes mock data; it does not verify maintenance work, authorize personnel, or actually clear an aircraft for flight.
- Utilization is sample data, not a computed operational metric. The status breakdown uses current mock records and includes the full fleet rather than the filtered subset.
- Detailed maintenance history and flight scheduling are outside the scope of this exercise. Releasing an aircraft does not assign a flight.
- The status visualization uses HTML and CSS rather than a charting dependency, with its counts also available as text.
- Data is held in module memory and resets on a full page reload.
- Client-side optimistic updates are a demonstration, not a concurrency solution. A real API would need authorization, validation and conflict handling.

## Testing and accessibility

Vitest and React Testing Library cover search, empty-state reset, load retry, confirmed release, rollback on failure, and detail load errors. The UI uses semantic headings, labels, native controls, visible focus styles, an inline confirmation with focus management, and live status/error feedback. Further keyboard, screen reader and responsive browser testing would be valuable.

## What to improve next

With more time, add actual maintenance records and flight scheduling, URL-synced filters, server-side pagination for larger fleets, role-based permissions, and browser-based accessibility and end-to-end tests. Move to TanStack Query when real server caching, retries, and stale-state behavior become important. Split the dashboard into smaller components as additional workflows are introduced.
