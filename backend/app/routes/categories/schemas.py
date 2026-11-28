from datetime import datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel


class SubcategoryResponse(BaseModel):
    id: str
    category_id: str
    name: str
    is_system: bool
    is_active: bool

    model_config = {"from_attributes": True}


class CategoryCreate(BaseModel):
    name: str


class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    is_active: Optional[bool] = None


class CategoryResponse(BaseModel):
    id: str
    name: str
    is_system: bool
    is_active: bool
    created_at: datetime
    spending: Decimal = Decimal("0")
    subcategories: list[SubcategoryResponse] = []

    model_config = {"from_attributes": True}