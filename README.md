`backend/README.md` and `frontend/README.md` have already been written. For the root `README.md`, replace its entire contents with the updated version below:

```markdown
# Ledger — Personal Finance Tracker

Full-stack personal finance tracking, automated bank statement ingestion, entity resolution, and cash-flow analytics application.

> **Status:** Active local development. Statement ingestion is validated for **OPay** bank statements (`CSV`/`XLSX`) and **Inter** / **Nubank** credit card PDF invoices.

## Background & Key Features

Tracking income, expenses, and recurring counterparties across financial accounts manually is error-prone. Ledger automates ingestion and analysis through a modular backend ETL pipeline and a feature-sliced Next.js dashboard:

- **Automated Statement & Invoice Ingestion:** Parses OPay `CSV`/`XLSX` bank statements through a multi-stage pipeline (validation, normalization, rule-based and fuzzy classification, deduplication, and batch persistence) plus two-step preview/confirm PDF invoice imports for Inter and Nubank.
- **Counterparty & Bank Entity Resolution:** Resolves normalized merchant, recipient, and bank identifiers using `RapidFuzz` matching and configurable classification rules.
- **Cash-Flow & Category Analytics:** Interactive dashboard summarizing balances, income vs. expense trends, category/subcategory breakdowns, counterparty rankings, goals, savings buckets, and investment snapshots.
- **Demo Mode Support:** Frontend supports standalone client-side demo data (`NEXT_PUBLIC_DEMO_MODE=true`) without requiring a live backend database.

## Architecture & Technology Stack

```text
┌──────────────────────────────────────┐      REST / JSON      ┌────────────────────────────────────┐
│          Next.js 16 Frontend         │ ────────────────────▶ │        FastAPI REST Backend        │
│ React 19 · TypeScript · Tailwind v4  │                       │ SQLAlchemy 2.0 Async · Pydantic v2 │
│   TanStack Query v5 · Zustand v5     │                       │   pandas · pdfplumber · RapidFuzz  │
└──────────────────────────────────────┘                       └────────────────────────────────────┘
                                                                                  │
                                                                                  ▼
                                                               ┌────────────────────────────────────┐
                                                               │     SQLite (aiosqlite) / Postgres  │
                                                               └────────────────────────────────────┘

```

* **Backend (`backend/`):** Python 3.12, FastAPI `0.115.6`, SQLAlchemy `2.0.36` (async), Pydantic `2.10.3`, `aiosqlite` / `asyncpg`, `pandas`, `openpyxl`, `pdfplumber`, `RapidFuzz`, `uvicorn`.
* **Frontend (`frontend/`):** Next.js `16.2.10` (App Router), React `19.2.4`, TypeScript `5`, Tailwind CSS `v4`, `@tanstack/react-query` `v5`, `zustand` `v5`, `recharts`, `@base-ui/react`, `lucide-react`.

## Repository Structure

```text
finanance-tracker/
├── backend/                 # FastAPI REST API, SQLAlchemy models, ETL & PDF pipelines
│   ├── app/                 # Application core, routers, services, and parsers
│   ├── migrations.py        # Idempotent schema migration runner (SQLite & PostgreSQL)
│   ├── requirements.txt     # Pinned Python dependencies
│   └── runtime.txt          # Python runtime version & start command
├── frontend/                # Next.js 16 App Router web client
│   ├── public/              # Static SVG assets
│   ├── src/                 # App routes, feature modules, shared UI, hooks, and stores
│   └── package.json         # Node dependencies and npm scripts
├── compare.py               # Utility script for comparing smoke test JSON snapshots
└── README.md                # Repository entry point (this file)

```

See [Subsystem Documentation](https://www.google.com/search?q=%23subsystem-documentation) for detailed architecture, API routes, and development guides.

## Prerequisites & Installation

* **Python:** `3.12` (see [`backend/runtime.txt`](https://www.google.com/search?q=./backend/runtime.txt))
* **Node.js:** `20+` and `npm`

### 1. Backend Setup

```bash
cd backend
python -m venv venv
# Windows (Git Bash / PowerShell):
source venv/Scripts/activate
# macOS / Linux:
# source venv/bin/activate

pip install -r requirements.txt

```

### 2. Frontend Setup

```bash
cd frontend
npm install

```

## Configuration

Both subsystems run locally with zero configuration using sensible defaults:

* **Backend (`backend/.env`, optional):**
| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `DATABASE_URL` | No | `sqlite+aiosqlite:///./finance.db` | Async SQLite or PostgreSQL connection string (`postgres://` and `postgresql://` auto-convert to `postgresql+asyncpg://`). |
| `UPLOAD_DIR` | No | `./uploads` | Directory where uploaded bank statements are stored. |
| `MAX_UPLOAD_SIZE` | No | `52428800` (50 MB) | Maximum upload payload size in bytes. |


* **Frontend (`frontend/.env.local`, optional):**
| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | No | `http://localhost:8000` | Base URL for the FastAPI backend. |
| `NEXT_PUBLIC_SITE_URL` | No | `http://localhost:3000` | Canonical origin used for SEO metadata, `sitemap.xml`, and `robots.txt`. |
| `NEXT_PUBLIC_DEMO_MODE` | No | `false` | Set to `true` or `1` to run the UI against in-memory seed data. |



## Running & Testing

Start the backend API (`http://localhost:8000`, Swagger UI at `http://localhost:8000/docs`):

```bash
cd backend
python migrations.py
python -m uvicorn app.main:app --reload --port 8000

```

Start the frontend client (`http://localhost:3000`):

```bash
cd frontend
npm run dev

```

Run frontend type-checking and linting:

```bash
cd frontend
npx tsc --noEmit
npm run lint

```

## Subsystem Documentation

* **[Backend Documentation](https://www.google.com/search?q=./backend/README.md):** FastAPI architecture, database models, `/api/v1` router surface, ETL/PDF ingestion pipelines, and schema migrations.
* **[Frontend Documentation](https://www.google.com/search?q=./frontend/README.md):** Next.js App Router structure, feature-sliced modules, state/data-fetching layers, SEO setup, and frontend scripts.

## License

MIT

```

```