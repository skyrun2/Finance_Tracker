import uuid
from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.bank import Bank
    from app.models.provider import Provider
    from app.models.transaction import Transaction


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