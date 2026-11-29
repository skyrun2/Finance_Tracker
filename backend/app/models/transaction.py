import uuid
from datetime import date, datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Optional

from sqlalchemy import DECIMAL, Boolean, Date, DateTime, ForeignKey, Index, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.counterparty import Counterparty, CounterpartyAccount
    from app.models.provider import Provider


class Transaction(Base):
    __tablename__ = "transactions"
    __table_args__ = (
        Index("ix_transactions_account_date", "account_id", "transaction_date"),
        Index("ix_transactions_category_date", "category_id", "transaction_date"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    account_id: Mapped[str] = mapped_column(String(36), ForeignKey("accounts.id"), nullable=False, index=True)
    category_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("categories.id"), nullable=True, index=True)
    subcategory_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("subcategories.id"), nullable=True, index=True)
    counterparty_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("counterparties.id"), nullable=True, index=True)
    counterparty_account_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("counterparty_accounts.id"), nullable=True)
    provider_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("providers.id"), nullable=True, index=True)
    import_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("imports.id"), nullable=True, index=True)

    description: Mapped[str] = mapped_column(String(500), nullable=False)
    original_description: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    amount: Mapped[Decimal] = mapped_column(DECIMAL(15, 2), nullable=False)
    balance: Mapped[Optional[Decimal]] = mapped_column(DECIMAL(15, 2), nullable=True)
    type: Mapped[str] = mapped_column(String(10), nullable=False, index=True)  # INCOME, EXPENSE, SAVINGS
    status: Mapped[str] = mapped_column(String(20), default="CLEARED")
    transaction_date: Mapped[datetime] = mapped_column(DateTime, nullable=False, index=True)
    due_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    payment_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    is_recurring: Mapped[bool] = mapped_column(Boolean, default=False)
    is_internal: Mapped[bool] = mapped_column(Boolean, default=False)
    external_id: Mapped[Optional[str]] = mapped_column(String(255), nullable=True, index=True)
    fingerprint: Mapped[Optional[str]] = mapped_column(String(64), nullable=True, index=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    account = relationship("Account", back_populates="transactions", lazy="selectin")
    category = relationship("Category", back_populates="transactions", lazy="selectin")
    subcategory = relationship("Subcategory", lazy="selectin")
    counterparty: Mapped["Counterparty | None"] = relationship(back_populates="transactions", lazy="selectin")
    counterparty_account: Mapped["CounterpartyAccount | None"] = relationship(lazy="selectin")
    provider: Mapped["Provider | None"] = relationship(back_populates="transactions", lazy="selectin")

    @property
    def account_name(self) -> Optional[str]:
        return self.account.name if self.account else None

    @property
    def category_name(self) -> Optional[str]:
        return self.category.name if self.category else None

    @property
    def subcategory_name(self) -> Optional[str]:
        return self.subcategory.name if self.subcategory else None

    @property
    def counterparty_name(self) -> Optional[str]:
        return self.counterparty.name if self.counterparty else None

    @property
    def provider_name(self) -> Optional[str]:
        return self.provider.name if self.provider else None

    @property
    def bank_name(self) -> Optional[str]:
        if self.counterparty_account and self.counterparty_account.bank:
            return self.counterparty_account.bank.name
        return None