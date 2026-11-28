import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.database import init_db
from app.lib.logger import logger
from app.routers import accounts, categories, dashboard, goals, imports, investments, savings, transactions

 
@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db() 
    await _seed_default_categories()
    yield


async def _seed_default_categories():
    from sqlalchemy import select
    from app.database import async_session
    from app.models import Category

    defaults = [
        "Bills & Utilities",
        "Transfers",
        "Self Transfers",
        "Savings",
        "Shopping & Payments",
        "Card Payments",
        "Betting & Gaming",
        "Loans & Debt",
        "Bank Charges & Taxes",
        "Cashback & Rewards",
        "Other",
    ]

    async with async_session() as db:
        result = await db.execute(select(Category.name).where(Category.is_system == True))
        existing = set(result.scalars().all())

        new_categories = [
            Category(name=name, is_system=True)
            for name in defaults
            if name not in existing
        ]
        if new_categories:
            db.add_all(new_categories)
            await db.commit()


app = FastAPI(
    title="finance",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def log_requests(request: Request, call_next):
    start = time.perf_counter()
    try:
        response = await call_next(request)
    except Exception as exc:
        duration_ms = round((time.perf_counter() - start) * 1000, 2)
        logger.error(
            "http.unhandled_exception",
            method=request.method,
            path=request.url.path,
            duration_ms=duration_ms,
            error=str(exc),
            exc_info=True,
        )
        return JSONResponse(status_code=500, content={"detail": str(exc)})

    duration_ms = round((time.perf_counter() - start) * 1000, 2)
    log_fn = (
        logger.error
        if response.status_code >= 500
        else (logger.warn if response.status_code >= 400 else logger.info)
    )
    log_fn(
        "http.request",
        method=request.method,
        path=request.url.path,
        status=response.status_code,
        duration_ms=duration_ms,
    )
    return response

app.include_router(accounts.router)
app.include_router(categories.router)
app.include_router(transactions.router)
app.include_router(goals.router)
app.include_router(imports.router)
app.include_router(investments.router)
app.include_router(savings.router)
app.include_router(dashboard.router)


@app.get("/api/health")
async def health_check():
    return {"status": "ok"}
