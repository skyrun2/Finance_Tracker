import uuid
from datetime import date, datetime
from decimal import Decimal
from typing import Optional

from sqlalchemy import Boolean, Date, DateTime, DECIMAL, ForeignKey, Index, Integer, String, Text, func, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Account(Base):
    __tablename__ = "accounts"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    type: Mapped[str] = mapped_column(String(20), nullable=False)
    balance: Mapped[Decimal] = mapped_column(DECIMAL(15, 2), default=0)
    currency: Mapped[str] = mapped_column(String(3), default="NGN")
    color: Mapped[Optional[str]] = mapped_column(String(7), nullable=True)
    include_in_dashboard: Mapped[bool] = mapped_column(Boolean, default=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    transactions = relationship("Transaction", back_populates="account")


class Category(Base):
    __tablename__ = "categories"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    is_system: Mapped[bool] = mapped_column(Boolean, default=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    transactions = relationship("Transaction", back_populates="category")
    subcategories = relationship("Subcategory", back_populates="category", lazy="selectin")


class Subcategory(Base):
    __tablename__ = "subcategories"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    category_id: Mapped[str] = mapped_column(String(36), ForeignKey("categories.id"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    is_system: Mapped[bool] = mapped_column(Boolean, default=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    category = relationship("Category", back_populates="subcategories")


class Counterparty(Base):
    __tablename__ = "counterparties"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(150), nullable=False, index=True)

    transactions: Mapped[list["Transaction"]] = relationship(back_populates="counterparty")
    accounts: Mapped[list["CounterpartyAccount"]] = relationship(back_populates="counterparty")


class CounterpartyAccount(Base):
    __tablename__ = "counterparty_accounts"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    counterparty_id: Mapped[str] = mapped_column(ForeignKey("counterparties.id"), nullable=False, index=True)
    identifier: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    account_type: Mapped[str] = mapped_column(String(50), nullable=False)
    bank_id: Mapped[str | None] = mapped_column(ForeignKey("banks.id"), nullable=True)
    provider_id: Mapped[str | None] = mapped_column(ForeignKey("providers.id"), nullable=True)

    counterparty: Mapped["Counterparty"] = relationship(back_populates="accounts")
    bank: Mapped["Bank | None"] = relationship(lazy="selectin")
    provider: Mapped["Provider | None"] = relationship(lazy="selectin")


class Bank(Base):
    __tablename__ = "banks"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(100), nullable=True, unique=True, index=True)
    slug: Mapped[str] = mapped_column(String(100), nullable=True, unique=True)
    code: Mapped[str | None] = mapped_column(String(20), nullable=True, unique=True)

    counterparty_accounts: Mapped[list["CounterpartyAccount"]] = relationship(back_populates="bank")


class Provider(Base):
    __tablename__ = "providers"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(100), nullable=True, unique=True, index=True)
    slug: Mapped[str] = mapped_column(String(100), nullable=True, unique=True)
    provider_type: Mapped[str] = mapped_column(String(20), nullable=False, default="BILLER")

    transactions: Mapped[list["Transaction"]] = relationship(back_populates="provider")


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


class Goal(Base):
    __tablename__ = "goals"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    category_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("categories.id"), nullable=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    target_amount: Mapped[float] = mapped_column(DECIMAL(15, 2), nullable=False)
    current_amount: Mapped[float] = mapped_column(DECIMAL(15, 2), default=0)
    month: Mapped[Optional[str]] = mapped_column(String(7), nullable=True)
    year: Mapped[int] = mapped_column(Integer, nullable=False)
    type: Mapped[str] = mapped_column(String(10), default="MONTHLY")
    deadline: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())


class Import(Base):
    __tablename__ = "imports"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    account_id: Mapped[str] = mapped_column(String(36), ForeignKey("accounts.id"), nullable=False)
    filename: Mapped[str] = mapped_column(String(500), nullable=False)
    original_filename: Mapped[str] = mapped_column(String(500), nullable=False)
    file_type: Mapped[str] = mapped_column(String(10), nullable=False)
    status: Mapped[str] = mapped_column(String(20), default="UPLOADED")
    total_rows: Mapped[int] = mapped_column(Integer, default=0)
    processed_rows: Mapped[int] = mapped_column(Integer, default=0)
    error_rows: Mapped[int] = mapped_column(Integer, default=0)
    error_log: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    checksum: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    processed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)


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


class ClassificationRule(Base):
    __tablename__ = "classification_rules"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    category_id: Mapped[str] = mapped_column(String(36), ForeignKey("categories.id"), nullable=False)
    rule_type: Mapped[str] = mapped_column(String(20), nullable=False)
    pattern: Mapped[str] = mapped_column(String(500), nullable=False)
    priority: Mapped[int] = mapped_column(Integer, default=0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())
