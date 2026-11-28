from datetime import datetime

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies.database import get_database_session
from app.routes.dashboard._helpers import (
    build_category_breakdown,
    build_daily_history,
    build_dashboard_summary,
    build_external_flow,
    build_monthly_history,
    build_yearly_history,
)
from app.routes.dashboard.schemas import (
    CategoryBreakdownItem,
    DashboardSummary,
    MonthlyHistoryPoint,
)

dashboard_router = APIRouter(prefix="/api/v1/dashboard", tags=["dashboard"])


@dashboard_router.get("/summary", response_model=DashboardSummary)
async def get_summary(
    start_date: datetime | None = Query(None),
    end_date: datetime | None = Query(None),
    months: int | None = Query(None),
    years: int | None = Query(None),
    days: int | None = Query(None),
    get_all: bool = Query(False),
    session: AsyncSession = Depends(get_database_session),
):
    return await build_dashboard_summary(
        session,
        start_date=start_date,
        end_date=end_date,
        months=months,
        years=years,
        days=days,
        get_all=get_all,
    )


@dashboard_router.get("/category-breakdown", response_model=list[CategoryBreakdownItem])
async def get_category_breakdown(
    start_date: datetime | None = Query(None),
    end_date: datetime | None = Query(None),
    months: int | None = Query(None),
    years: int | None = Query(None),
    days: int | None = Query(None),
    get_all: bool = Query(False),
    txn_type: str = Query("EXPENSE"),
    exclude_internal: bool = Query(False),
    session: AsyncSession = Depends(get_database_session),
):
    return await build_category_breakdown(
        session,
        start_date=start_date,
        end_date=end_date,
        months=months,
        years=years,
        days=days,
        get_all=get_all,
        txn_type=txn_type,
        exclude_internal=exclude_internal,
    )


@dashboard_router.get("/external-flow", response_model=list[MonthlyHistoryPoint])
async def get_external_flow(
    start_date: datetime | None = Query(None),
    end_date: datetime | None = Query(None),
    months: int | None = Query(None),
    years: int | None = Query(None),
    days: int | None = Query(None),
    get_all: bool = Query(False),
    session: AsyncSession = Depends(get_database_session),
):
    return await build_external_flow(
        session,
        start_date=start_date,
        end_date=end_date,
        months=months,
        years=years,
        days=days,
        get_all=get_all,
    )


@dashboard_router.get("/monthly-history", response_model=list[MonthlyHistoryPoint])
async def get_monthly_history(
    start_date=Query(""),
    months: int = Query(6),
    session: AsyncSession = Depends(get_database_session),
):
    return await build_monthly_history(session, start_date=start_date, months=months)


@dashboard_router.get("/daily-history", response_model=list[MonthlyHistoryPoint])
async def get_daily_history(
    start_date: str = Query(""),
    days: int = Query(30),
    session: AsyncSession = Depends(get_database_session),
):
    return await build_daily_history(session, start_date=start_date, days=days)


@dashboard_router.get("/yearly-history", response_model=list[MonthlyHistoryPoint])
async def get_yearly_history(
    years: int = Query(5, ge=1, le=30),
    start_date: str = Query(""),
    session: AsyncSession = Depends(get_database_session),
):
    return await build_yearly_history(session, years=years, start_date=start_date)