from app.services.etl.state import ClassificationDataState
from app.models import Bank, Provider
from app.services.etl.stages.opay.constants import ACCOUNT_TYPE_IDENTIFIER
from app.services.parsers.base import ParsedTransaction
from app.services.name_matcher import StreamingNameMatcher

def get_bank(
    description: str,
    txn: ParsedTransaction,
    state: ClassificationDataState,
) -> Bank | None:
    if txn.category_name != "Transfers" or "|" not in description:
        return None
    parts = description.split("|")
    if len(parts) < 2:
        return None
    raw_bank_name = parts[1].strip().casefold()
    if not raw_bank_name:
        return None
    resolved_bank_name = state.resolve_bank_name(raw_name=raw_bank_name)
    return state.get_or_create_bank(name=resolved_bank_name)


def get_provider(
    description: str,
    txn: ParsedTransaction,
    state: ClassificationDataState,
) -> Provider | None:
    if "|" not in description:
        return None
    parts = description.split("|")
    category = txn.category_name

    if category == "Bills & Utilities" and len(parts) >= 3:
        provider_name = parts[2].strip().casefold()
        if provider_name:
            return state.get_or_create_provider(provider_name, provider_type="BILLER")

    elif category == "Betting & Gaming" and len(parts) >= 2:
        provider_name = parts[-1].strip().casefold()
        if provider_name:
            return state.get_or_create_provider(provider_name, provider_type="BETTING")

    return None


def _link_counterparty(
    txn: ParsedTransaction,
    state: ClassificationDataState,
    account_name: str,
    identifier: str,
    acc_type: str | None,
    bank: Bank | None = None,
    provider: Provider | None = None,
) -> ParsedTransaction:
    if not account_name or not identifier or not acc_type:
        return txn

    counterparty = state.get_or_create_counterparty(name=account_name)
    txn.counterparty_id = counterparty.id
    txn.counterparty_name = counterparty.name

    if provider is not None:
        txn.provider_id = provider.id
        txn.provider_name = provider.name

    cpa = state.get_or_create_account(
        identifier=identifier,
        counterparty_id=counterparty.id,
        account_type=acc_type,
        bank=bank,
        provider=provider,
    )
    if cpa is not None:
        txn.counterparty_account_id = cpa.id

    return txn


def get_counterparty(
    description: str,
    txn: ParsedTransaction,
    state: ClassificationDataState,
) -> ParsedTransaction:
    if "|" not in description:
        return txn

    category = txn.category_name
    parts = description.casefold().split("|")

    if category == "Transfers":
        if len(parts) < 3:
            return txn
        first_part = parts[0].strip()
        if "from" in first_part and "pos business" in first_part:
            raw_account_name = first_part.split("pos business", 1)[1].strip()
        elif "from" in first_part:
            raw_account_name = first_part.split("from", 1)[1].strip()
        elif "to pos transfer-" in first_part:
            raw_account_name = first_part.split("to pos transfer-", 1)[1].strip()
        elif "to" in first_part:
            raw_account_name = first_part.split("to", 1)[1].strip()
        else:
            return txn
                
        resolved_account_name = state.resolve_account_name(raw_name=raw_account_name)

        identifier = parts[2].strip()
        acc_type = ACCOUNT_TYPE_IDENTIFIER.get("transfer")
        bank = get_bank(description=description, txn=txn, state=state)
        return _link_counterparty(
            txn=txn,
            state=state,
            account_name=resolved_account_name,
            identifier=identifier,
            acc_type=acc_type,
            bank=bank,
        )

    if category == "Bills & Utilities":
        if len(parts) < 2:
            return txn
        identifier = parts[1].strip()
        sub_key = (txn.subcategory_name or "").casefold()
        acc_type = ACCOUNT_TYPE_IDENTIFIER.get(sub_key)
        provider = get_provider(description=description, txn=txn, state=state)
        return _link_counterparty(
            txn=txn,
            state=state,
            account_name=identifier,
            identifier=identifier,
            acc_type=acc_type,
            provider=provider,
        )

    if category == "Betting & Gaming":
        if len(parts) < 2:
            return txn
        identifier = parts[1].strip()
        acc_type = ACCOUNT_TYPE_IDENTIFIER.get("betting")
        provider = get_provider(description=description, txn=txn, state=state)
        return _link_counterparty(
            txn=txn,
            state=state,
            account_name=identifier,
            identifier=identifier,
            acc_type=acc_type,
            provider=provider,
        )

    return txn