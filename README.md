# LYRA — Intelligent Disaster Relief and Resource Coordination Platform

**Tagline:** *Connecting Resources. Restoring Lives.*

LYRA is a production-quality React + TypeScript frontend for coordinating disaster relief operations across administrators, partner organizations, field coordinators, volunteers, and disaster-affected communities.

## Tech Stack

- **Framework:** React 18, Vite 6, TypeScript (strict)
- **Styling & UI:** Tailwind CSS, Radix UI primitives (shadcn/ui patterns), Framer Motion, Lucide React
- **State & Networking:** TanStack Query v5, Zustand, Axios
- **Forms & Validation:** React Hook Form + Zod
- **Data Visualization & Maps:** Recharts, React Leaflet + OpenStreetMap
- **Utilities & Testing:** date-fns, Sonner, Vitest + React Testing Library

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

To create a production build:

```bash
npm run build
```

To run the automated test suite:

```bash
npm test
```

## Environment Variables

Copy `.env.example` to `.env`:

```env
VITE_API_BASE_URL=http://localhost:8085
VITE_USE_MOCK_API=true
VITE_APP_NAME=LYRA
```

- Set `VITE_USE_MOCK_API=true` for interconnected in-browser demonstration mode across all 13 entities.
- Set `VITE_USE_MOCK_API=false` to route requests through the live Axios adapters (`src/services/api/liveServices.ts`) to Spring Boot (`http://localhost:8085`). See [BACKEND_INTEGRATION.md](./BACKEND_INTEGRATION.md) for verified and unresolved API contracts.

## Demo Preview Accounts (`VITE_USE_MOCK_API=true`)

On `/login`, click any demo role card (or enter email + `LyraDemo@2026`):

| Role | Email | Capabilities |
| --- | --- | --- |
| Administrator | `admin@lyra-relief.org` | Governance KPIs, user access, NGO verification, categories, service areas, duplicate reviews, read-only audit logs |
| Partner Organization | `partner@seva-relief.org` | Resource offer creation/editing, reserved stock visibility, allocation tracking, contribution analytics |
| Field Coordinator | `coordinator@lyra-relief.org` | Report triage, aid needs, 3-column matching workspace, allocation cancellation, volunteer dispatch, proof verification, operations map |
| Volunteer | `volunteer@lyra-relief.org` | Mobile-friendly task queue, status transitions, delivery proof upload with photo preview, delivery history |

Affected community members can access `/report-need` and `/track-report` without logging in.
