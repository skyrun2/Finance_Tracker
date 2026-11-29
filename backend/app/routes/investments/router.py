from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies.database import get_database_session
from app.routes.investments._helpers import (
    compute_investment_flows,
    fetch_active_investments,
    fetch_investment_by_id,
    fetch_investment_history,
    record_investment_snapshot,
)
from app.routes.investments.schemas import (
    InvestmentFlowPoint,
    InvestmentHistoryResponse,
    InvestmentResponse,
    InvestmentSnapshotCreate,
)

investments_router = APIRouter(prefix="/api/v1/investments", tags=["investments"])


@investments_router.get("", response_model=list[InvestmentResponse])
async def get_investments(session: AsyncSession = Depends(get_database_session)):
    return await fetch_active_investments(session)


@investments_router.post("/{investment_id}/snapshot", response_model=InvestmentResponse)
async def create_investment_snapshot(
    investment_id: str,
    payload: InvestmentSnapshotCreate,
    session: AsyncSession = Depends(get_database_session),
):
    investment = await fetch_investment_by_id(session, investment_id)
    if investment is None:
        raise HTTPException(status_code=404, detail="Investment not found")
    return await record_investment_snapshot(session, investment, payload.value)


@investments_router.get("/history", response_model=list[InvestmentHistoryResponse])
async def get_investment_history(
    months: int = Query(12),
    session: AsyncSession = Depends(get_database_session),
):
    return await fetch_investment_history(session, months)


@investments_router.get("/flows", response_model=list[InvestmentFlowPoint])
async def get_investment_flows(
    months: int = Query(2, ge=1, le=12),
    session: AsyncSession = Depends(get_database_session),
):
    return await compute_investment_flows(session, months)