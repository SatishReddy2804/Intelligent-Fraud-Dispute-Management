# SafeTrace Web Integration & Deployment Guide

## Architecture

```text
Customer / Operations Browser
        │
        ▼
Netlify Frontend (frontend/ — React 19 + TypeScript + Vite + Tailwind CSS)
        │  VITE_API_BASE_URL
        ▼
Render Integration Backend (backend/ — Node.js + Express + TypeScript)
        │  Authenticated ServiceNow REST calls (Basic Auth -> encrypted server-side session)
        ▼
ServiceNow Brasil (Scope: x_1755386_safetr_0)
  ├── /api/x_1755386_safetr_0/bfd_portal_api
  ├── /api/x_1755386_safetr_0/bfd_agent_api
  └── /api/x_1755386_safetr_0/bfd_console_api
```

## Verified ServiceNow Endpoints

### Customer Portal API (`/api/x_1755386_safetr_0/bfd_portal_api`)
- `GET /me` -> `GET /api/customer/me`
- `GET /my-accounts` -> `GET /api/customer/accounts`
- `GET /account-transactions?account_id=&limit=` -> `GET /api/customer/transactions`
- `GET /my-cases` -> `GET /api/customer/cases`
- `GET /case-detail?case_id=` -> `GET /api/customer/cases/:caseId`
- `POST /triage-preview` -> `POST /api/customer/triage-preview`
- `POST /create-case` -> `POST /api/customer/cases`
- `POST /add-comment` -> `POST /api/customer/cases/:caseId/comments`
- `POST /submit-csat` -> `POST /api/customer/cases/:caseId/csat`
- `GET /case-attachments?case_id=` -> `GET /api/customer/cases/:caseId/attachments`
- `POST /case-attachment` -> `POST /api/customer/cases/:caseId/attachments`

### Operations Console API (`/api/x_1755386_safetr_0/bfd_console_api`)
- `GET /summary` -> `GET /api/operations/summary`
- `GET /queues?limit=` -> `GET /api/operations/queues`
- `GET /queue?key=&limit=` -> `GET /api/operations/queues/:key`
- `GET /my-work?limit=` -> `GET /api/operations/my-work`
- `GET /case360?case_id=` -> `GET /api/operations/case360/:caseId`

### AI Agent API (`/api/x_1755386_safetr_0/bfd_agent_api`)
- `POST /assess` -> `POST /api/triage/assess`
- `POST /validate` -> `POST /api/triage/validate`
- `POST /intake` -> `POST /api/triage/intake`
- `GET /explain?case_id=` -> `GET /api/triage/explain/:caseId`
- `POST /override` -> `POST /api/triage/override`
- `GET /policy?case_type=&risk_level=` -> `GET /api/triage/policy`

## Local Development

### 1. Backend (`backend/`)
```bash
cd backend
cp .env.example .env
# Set SERVICENOW_INSTANCE_URL in .env
npm install
npm run dev
```

### 2. Frontend (`frontend/`)
```bash
cd frontend
cp .env.example .env
# Set VITE_API_BASE_URL=http://localhost:10000
npm install
npm run dev
```

## Render Deployment (Backend)
- `render.yaml` is configured at the repository root (`rootDir: backend`, `buildCommand: npm install && npm run build`, `startCommand: npm start`, `healthCheckPath: /api/health`).
- Set `SERVICENOW_INSTANCE_URL` and `ALLOWED_ORIGINS` (your Netlify URL) in Render Environment Variables.

## Netlify Deployment (Frontend)
- `netlify.toml` is configured at the repository root (`base = "frontend"`, `command = "npm run build"`, `publish = "dist"`, SPA redirect `/* -> /index.html`).
- `frontend/public/_redirects` also provides SPA fallback.
- Set `VITE_API_BASE_URL` to your Render backend URL in Netlify Site Environment Variables.
