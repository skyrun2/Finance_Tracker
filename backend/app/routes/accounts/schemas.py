from datetime import datetime
from decimal import Decimal
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict

AccountType = Literal["CHECKING", "SAVINGS", "CREDIT_CARD", "INVESTMENT"]


class AccountCreate(BaseModel):
    name: str
    type: AccountType
    balance: Decimal = Decimal("0")
    currency: str = "NGN"
    color: Optional[str] = None
    include_in_dashboard: bool = True


class AccountUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[AccountType] = None
    balance: Optional[Decimal] = None
    currency: Optional[str] = None
    color: Optional[str] = None
    include_in_dashboard: Optional[bool] = None
    is_active: Optional[bool] = None


class AccountResponse(BaseModel):
    id: str
    name: str
    type: str
    balance: Decimal
    currency: str
    color: Optional[str]
    include_in_dashboard: bool
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)