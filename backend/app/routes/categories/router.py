from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies.database import get_database_session
from app.routes.categories._helpers import (
    create_category_record,
    deactivate_category_record,
    fetch_active_categories_with_spending,
    fetch_active_category,
    update_category_record,
)
from app.routes.categories.schemas import CategoryCreate, CategoryResponse, CategoryUpdate

categories_router = APIRouter(prefix="/api/v1/categories", tags=["categories"])


@categories_router.get("", response_model=list[CategoryResponse])
async def get_categories(
    month: int | None = Query(None),
    year: int | None = Query(None),
    session: AsyncSession = Depends(get_database_session),
):
    return await fetch_active_categories_with_spending(session, month, year)


@categories_router.post("", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
async def create_category(
    payload: CategoryCreate, session: AsyncSession = Depends(get_database_session)
):
    return await create_category_record(session, payload)


@categories_router.get("/{category_id}", response_model=CategoryResponse)
async def get_category(category_id: str, session: AsyncSession = Depends(get_database_session)):
    category = await fetch_active_category(session, category_id)
    if category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    return category


@categories_router.patch("/{category_id}", response_model=CategoryResponse)
async def update_category(
    category_id: str,
    payload: CategoryUpdate,
    session: AsyncSession = Depends(get_database_session),
):
    category = await fetch_active_category(session, category_id)
    if category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    if category.is_system:
        raise HTTPException(status_code=400, detail="Default categories cannot be modified")
    return await update_category_record(session, category, payload)


@categories_router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_category(
    category_id: str, session: AsyncSession = Depends(get_database_session)
):
    category = await fetch_active_category(session, category_id)
    if category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    if category.is_system:
        raise HTTPException(status_code=400, detail="Default categories cannot be deleted")
    await deactivate_category_record(session, category)