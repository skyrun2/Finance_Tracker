import uuid
from app.models import Subcategory,Bank,Provider,CounterpartyAccount,Counterparty
from app.services.parsers.base import ParsedTransaction
from app.services.etl.stages.opay.constants import *
from app.services.etl.stages.opay.get_provider import get_provider
from app.services.etl.stages.opay.get_bank import get_bank
from app.lib.types import Hint, Category_hinter




import uuid

from app.models import Counterparty, CounterpartyAccount, Provider, Bank
from app.services.parsers.base import ParsedTransaction
from app.services.etl.stages.opay.constants import *
from dataclasses import dataclass

@dataclass
class CounterpartyResult:
    banks: dict[str, Bank | None]
    counterparties: dict[str, Counterparty | None]
    counterparty_accounts: dict[str, CounterpartyAccount | None]
    providers: dict[str, Provider | None]
    txn: ParsedTransaction


def get_counterparty(
    description: str,
    counterparties: dict[str, Counterparty | None],
    counterparty_accounts: dict[str, CounterpartyAccount | None],
    providers: dict[str, Provider | None],
    banks: dict[str, Bank | None],
    txn: ParsedTransaction,
) -> CounterpartyResult:
    
    new_counterparties = counterparties.copy()
    new_counterparty_accounts = counterparty_accounts.copy()
    new_providers = providers.copy()
    new_banks = banks.copy()

    category: Category_hinter = txn.category_name

    # Resolve account name, identifier and type
    parts = description.casefold().split("|")

    if category == "Transfers":
        if len(parts) < 3:
            return new_banks, new_counterparties, new_counterparty_accounts, new_providers, txn

        first_part = parts[0].strip()

        if "from" in first_part and "pos business" in first_part:
            acc_name = first_part.split("pos business", 1)[1].strip()

        elif "from" in first_part:
            acc_name = first_part.split("from", 1)[1].strip()

        elif "to pos transfer-" in first_part:
            acc_name = first_part.split("to pos transfer-", 1)[1].strip()

        elif "to" in first_part:
            acc_name = first_part.split("to", 1)[1].strip()

        else:
            return new_banks, new_counterparties, new_counterparty_accounts, new_providers, txn

        identifier = parts[2].strip()
        acc_type = ACCOUNT_TYPE_IDENTIFIER.get(category)

    elif category == "Bills & Utilities":
        if len(parts) < 2:
            return new_banks, new_counterparties, new_counterparty_accounts, new_providers, txn

        identifier = parts[1].strip()
        acc_name = identifier
        acc_type = ACCOUNT_TYPE_IDENTIFIER.get(txn.subcategory_name)

    elif category == "Betting & Gaming":
        if len(parts) < 2:
            return new_banks, new_counterparties, new_counterparty_accounts, new_providers, txn

        identifier = parts[1].strip()
        acc_name = identifier
        acc_type = ACCOUNT_TYPE_IDENTIFIER.get(category)

    else:
        return new_banks, new_counterparties, new_counterparty_accounts, new_providers, txn

    if not acc_type:
        return new_banks, new_counterparties, new_counterparty_accounts, new_providers, txn

    # Normalize dictionary keys
    acc_name = acc_name.casefold()
    identifier = identifier.casefold()

    # Get or create counterparty
    counterparty = new_counterparties.get(acc_name)

    if counterparty is None:
        counterparty_id = str(uuid.uuid4())

        while any(
            cp.id == counterparty_id
            for cp in new_counterparties.values()
            if cp is not None
        ):
            counterparty_id = str(uuid.uuid4())

        counterparty = Counterparty(
            id=counterparty_id,
            name=acc_name
        )

        new_counterparties[acc_name] = counterparty

    # Get or create counterparty account
    counterparty_acc = new_counterparty_accounts.get(identifier)

    if counterparty_acc is None:
        counterparty_acc_id = str(uuid.uuid4())

        while any(
            acc.id == counterparty_acc_id
            for acc in new_counterparty_accounts.values()
            if acc is not None
        ):
            counterparty_acc_id = str(uuid.uuid4())

        new_banks, bank = get_bank(
            description=description,
            banks=new_banks,
            txn=txn
        )

        new_providers, provider = get_provider(
            description=description,
            providers=new_providers
        )

        counterparty_acc = CounterpartyAccount(
            id=counterparty_acc_id,
            counterparty_id=counterparty.id,
            identifier=identifier,
            bank_id=bank.id,
            provider_id=provider.id,
            account_type=acc_type
        )

        new_counterparty_accounts[identifier] = counterparty_acc
        
    return CounterpartyResult(
    banks=new_banks,
    counterparties=new_counterparties,
    counterparty_accounts=new_counterparty_accounts,
    providers=new_providers,
    txn=txn
    )