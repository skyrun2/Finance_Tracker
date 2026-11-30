# Backend — Finance Tracker API

FastAPI asynchronous REST API, SQLAlchemy 2.0 persistence layer, and multi-stage statement/invoice ingestion engine for Ledger.

## Overview

The backend owns:

- **REST API (`/api/v1/*` & `/api/health`):** CRUD and aggregation endpoints for accounts, categories, transactions, goals, imports, investments, savings, and dashboard analytics.
- **Database Lifecycle & Migrations:** Automatic table initialization and system category seeding on startup via `app/core/lifespan.py`, paired with idempotent column/table migrations in `migrations.py`.
- **Bank Statement ETL Pipeline (`app/services/etl/`):** File validation, OPay `CSV`/`XLSX` parsing, transaction normalization, rule-based + fuzzy classification, duplicate detection, and atomic batch persistence.
- **Credit Card PDF Pipeline (`app/services/pdf_import/`):** Text extraction (`pdfplumber`), bank signature detection, parser dispatch (Inter & Nubank), and two-step invoice preview/confirmation.

## Architecture & Directory Structure

```text
backend/
├── app/
│   ├── core/                # Settings (pydantic-settings), lifespan seeders, logging, middleware, exceptions
│   ├── dependencies/        # FastAPI dependency providers (async DB session, pagination)
│   ├── lib/                 # Shared domain constants, types, and query helpers
│   ├── models/              # SQLAlchemy 2.0 ORM models (Account, Transaction, Category, Counterparty, Import, etc.)
│   ├── routes/              # Domain routers (router.py, schemas.py, _helpers.py per resource)
│   │   ├── accounts/
│   │   ├── categories/
│   │   ├── dashboard/
│   │   ├── goals/
│   │   ├── imports/
│   │   ├── investments/
│   │   ├── savings/
│   │   └── transactions/
│   ├── services/
│   │   ├── etl/             # Statement ETL orchestrator, state cache, and stages
│   │   ├── parsers/         # Statement parser base interface, factory, and OPay parser
│   │   ├── pdf_import/      # PDF extractors, bank detectors, invoice parsers (Inter, Nubank), and pipeline
│   │   ├── bank_matcher.py  # Fuzzy bank resolution (RapidFuzz)
│   │   ├── classifier.py    # Rule-based transaction classification
│   │   ├── name_matcher.py  # Counterparty name normalization and fuzzy matching
│   │   └── transaction_metrics.py
│   ├── utils/               # Date parsing and normalization utilities
│   ├── database.py          # Async SQLAlchemy engine and session factory
│   └── main.py              # FastAPI app factory, CORS middleware, and router registration
├── migrations.py            # Idempotent schema migration script for SQLite and PostgreSQL
├── requirements.txt         # Pinned Python dependencies
├── runtime.txt              # Target runtime (python-3.12) and launch command
└── smoke_snapshot.py        # API smoke-test snapshot runner
```

## Dependencies

Key packages defined in [`requirements.txt`](./requirements.txt):

- **Web & Validation:** `fastapi==0.115.6`, `uvicorn==0.34.0`, `pydantic==2.10.3`, `pydantic-settings==2.7.0`, `python-multipart==0.0.19`
- **Database:** `SQLAlchemy==2.0.36`, `aiosqlite==0.20.0`, `asyncpg==0.30.0`, `greenlet==3.5.6`
- **Parsing & Matching:** `pandas==2.2.3`, `openpyxl==3.1.5`, `pdfplumber==0.11.4`, `pypdfium2==5.14.0`, `RapidFuzz==3.14.6`

## Installation & Configuration

1. **Create a virtual environment and install dependencies:**

   ```bash
   python -m venv venv
   source venv/Scripts/activate   # Windows
   # source venv/bin/activate     # macOS / Linux
   pip install -r requirements.txt
   ```

2. **Configure environment variables (optional):**

   Settings are loaded from `backend/.env` by `app/core/config.py`:

   ```env
   DATABASE_URL=sqlite+aiosqlite:///./finance.db
   UPLOAD_DIR=./uploads
   MAX_UPLOAD_SIZE=52428800
   ```

   `postgres://` and `postgresql://` URLs are automatically rewritten to `postgresql+asyncpg://`.

## Usage & API Interfaces

1. **Run schema migrations and start the server:**

   ```bash
   python migrations.py
   python -m uvicorn app.main:app --reload --port 8000
   ```

2. **API Endpoints:**
   - Interactive OpenAPI docs: `http://localhost:8000/docs`
   - Health check: `GET /api/health`
   - Resource prefixes registered in `app/main.py`:
     - `/api/v1/accounts` — Account CRUD and deactivation
     - `/api/v1/categories` — Categories, subcategories, and monthly spending totals
     - `/api/v1/transactions` — Paginated filtering, creation, updates, and bulk deletion
     - `/api/v1/imports` — Bank statement upload (`POST /bank-statement`), PDF invoice preview/confirm, and import history
     - `/api/v1/dashboard` — Financial summary, category breakdowns, external flows, and daily/monthly/yearly history
     - `/api/v1/goals` — Spending targets and progress tracking
     - `/api/v1/investments` — Investment accounts, value snapshots, and flow metrics
     - `/api/v1/savings` — Savings overview and bucket management

## Development & Testing

- **Startup Seeding:** On boot, `lifespan` initializes database tables and seeds default system categories (`Bills & Utilities`, `Transfers`, `Self Transfers`, `Savings`, `Shopping & Payments`, `Card Payments`, `Betting & Gaming`, `Loans & Debt`, `Bank Charges & Taxes`, `Cashback & Rewards`, `Other`).
- **Smoke Testing:** Capture and compare endpoint responses using `smoke_snapshot.py` and `../compare.py`:

  ```bash
  python smoke_snapshot.py
  ```

- **Conventions:** Each route package under `app/routes/<domain>/` isolates HTTP handlers (`router.py`), Pydantic contracts (`schemas.py`), and database query/mutation logic (`_helpers.py`).

## Related Documentation

- [Root Repository README](../README.md)
- [Frontend Subsystem README](../frontend/README.md)