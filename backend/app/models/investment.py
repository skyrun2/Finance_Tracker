import uuid
from datetime import date, datetime
from typing import Optional

from sqlalchemy import DECIMAL, Boolean, Date, DateTime, ForeignKey, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Investment(Base):
    __tablename__ = "investments"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    current_value: Mapped[float] = mapped_column(DECIMAL(15, 2), default=0)
    invested_value: Mapped[float] = mapped_column(DECIMAL(15, 2), default=0)
    type: Mapped[str] = mapped_column(String(20), nullable=False)  # CDI, CDI_PLUS, CRYPTO
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())


class InvestmentHistory(Base):
    __tablename__ = "investment_history"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    investment_id: Mapped[str] = mapped_column(String(36), ForeignKey("investments.id"), nullable=False)
    value: Mapped[float] = mapped_column(DECIMAL(15, 2), nullable=False)
    date: Mapped[date] = mapped_column(Date, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    investment = relationship("Investment", lazy="selectin")