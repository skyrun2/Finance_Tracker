from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies.database import get_database_session
from app.routes.savings._helpers import (
    build_savings_overview,
    create_savings_bucket_record,
    deactivate_savings_bucket_record,
    fetch_active_savings_bucket,
    fetch_savings_bucket_by_id,
    update_savings_bucket_record,
)
from app.routes.savings.schemas import SavingsBucketCreate, SavingsBucketUpdate

savings_router = APIRouter(prefix="/api/v1/savings", tags=["savings"])


@savings_router.get("")
async def get_savings(
    months: int = Query(6, ge=1, le=24),
    session: AsyncSession = Depends(get_database_session),
):
    return await build_savings_overview(session, months)


@savings_router.post("/buckets", status_code=status.HTTP_201_CREATED)
async def create_savings_bucket(
    payload: SavingsBucketCreate,
    session: AsyncSession = Depends(get_database_session),
):
    return await create_savings_bucket_record(session, payload)


@savings_router.patch("/buckets/{bucket_id}")
async def update_savings_bucket(
    bucket_id: str,
    payload: SavingsBucketUpdate,
    session: AsyncSession = Depends(get_database_session),
):
    bucket = await fetch_active_savings_bucket(session, bucket_id)
    if bucket is None:
        raise HTTPException(status_code=404, detail="Savings bucket not found")
    return await update_savings_bucket_record(session, bucket, payload)


@savings_router.delete("/buckets/{bucket_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_savings_bucket(
    bucket_id: str,
    session: AsyncSession = Depends(get_database_session),
):
    bucket = await fetch_savings_bucket_by_id(session, bucket_id)
    if bucket is None:
        raise HTTPException(status_code=404, detail="Savings bucket not found")
    await deactivate_savings_bucket_record(session, bucket)