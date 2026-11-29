import uuid
from typing import TYPE_CHECKING

from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.counterparty import CounterpartyAccount


class Bank(Base):
    __tablename__ = "banks"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(100), nullable=True, unique=True, index=True)
    slug: Mapped[str] = mapped_column(String(100), nullable=True, unique=True)
    code: Mapped[str | None] = mapped_column(String(20), nullable=True, unique=True)

    counterparty_accounts: Mapped[list["CounterpartyAccount"]] = relationship(back_populates="bank")