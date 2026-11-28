import uuid
from typing import TYPE_CHECKING

from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.transaction import Transaction


class Provider(Base):
    __tablename__ = "providers"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(100), nullable=True, unique=True, index=True)
    slug: Mapped[str] = mapped_column(String(100), nullable=True, unique=True)
    provider_type: Mapped[str] = mapped_column(String(20), nullable=False, default="BILLER")

    transactions: Mapped[list["Transaction"]] = relationship(back_populates="provider")