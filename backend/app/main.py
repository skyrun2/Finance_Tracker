from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.lifespan import lifespan
from app.core.middleware import log_requests_middleware
from app.routes.accounts import accounts_router
from app.routes.categories import categories_router
from app.routes.dashboard import dashboard_router
from app.routes.goals import goals_router
from app.routes.imports import imports_router
from app.routes.investments import investments_router
from app.routes.savings import savings_router
from app.routes.transactions import transactions_router


def create_app() -> FastAPI:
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
    app.middleware("http")(log_requests_middleware)

    app.include_router(accounts_router)
    app.include_router(categories_router)
    app.include_router(transactions_router)
    app.include_router(goals_router)
    app.include_router(imports_router)
    app.include_router(investments_router)
    app.include_router(savings_router)
    app.include_router(dashboard_router)

    @app.get("/api/health")
    async def health_check():
        return {"status": "ok"}

    return app


app = create_app()