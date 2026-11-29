import logging

from app.services.etl.state import ClassificationDataState
from app.services.etl.stages.opay.constants import (
    BANK_CHARGES_AND_FEES,
    CARDS,
    CASHBACKS,
    CATEGORIES,
    CategoryHint,
    DescriptionHint,
    LOANS,
    OPAY_SAVINGS_PRODUCTS,
    OPAY_SAVINGS_PRODUCTS_FOR_SUB_CAT,
    SHOPPING,
)
from app.services.parsers.base import ParsedTransaction

logger = logging.getLogger(__name__)


def get_category(
    description: str,
    txn: ParsedTransaction,
    state: ClassificationDataState,
) -> tuple[ParsedTransaction, DescriptionHint]:
    desc = description.strip().casefold()
    words = desc.split()
    first_word = words[0] if words else ""
    hint: DescriptionHint = {
        "has_pipe": False,
        "type": None,
        "first_words_len": 0,
    }
    categories = state.categories

    def _fallback_other() -> None:
        other = categories.get("other") or categories.get("Other")
        if other is not None:
            txn.category_id = other.id
            txn.category_name = other.name
        else:
            txn.category_id = None
            txn.category_name = "Other"

    def assign(key: str) -> None:
        if hint["type"] is None:
            hint["type"] = key

        category_label = CATEGORIES.get(key, key)
        cat_obj = categories.get(category_label.casefold()) or categories.get(category_label)
        if cat_obj is not None:
            txn.category_id = cat_obj.id
            txn.category_name = cat_obj.name
        else:
            logger.warning("Category '%s' missing in DB for description: %s", category_label, description)
            _fallback_other()

    # 1. Pipe-separated transaction details
    if "|" in desc:
        first_part = desc.split("|", 1)[0].strip()
        first_words = first_part.split()
        hint["has_pipe"] = True
        hint["first_words_len"] = len(first_words)

        if len(first_words) == 1:
            merchant = first_words[0]
            if merchant in SHOPPING:
                assign(SHOPPING[merchant].casefold())
            elif merchant in CATEGORIES:
                assign(merchant)
            else:
                logger.warning("Unclassified pipe merchant '%s': %s", merchant, description)
                _fallback_other()
        else:
            if "data" in first_words:
                assign("mobile data")
            elif "transfer" in first_words:
                if "easemoni" in first_words:
                    assign("loan")
                    hint["type"] = "easemoni"
                else:
                    assign("transfer")
            elif "money-bank" in first_words:
                assign("self-transfer")
                txn.is_internal = True
            elif "third-party" in first_words:
                assign("online payments")
            elif "card" in first_words:
                assign("card")
            else:
                logger.warning("Unclassified pipe prefix '%s': %s", first_part, description)
                _fallback_other()

    # 2. OPay savings products -> map to SAVINGS transaction type
    elif first_word in OPAY_SAVINGS_PRODUCTS:
        assign("savings")
        hint["type"] = first_word
        txn.type = "SAVINGS"
        txn.is_internal = True

    # 3. Bank charges
    elif first_word in BANK_CHARGES_AND_FEES:
        assign("bank charges and fees")
        hint["type"] = first_word

    # 4. Loans
    elif first_word in LOANS:
        assign("loan")
        hint["type"] = first_word

    # 5. Cashback
    elif first_word in CASHBACKS:
        assign("cashback")
        hint["type"] = first_word

    # 6. Card transactions
    elif desc in CARDS or first_word in CARDS:
        assign("card")
        hint["type"] = first_word

    # 7. Unclassified
    else:
        logger.warning("Unclassified description (first_word='%s'): %s", first_word, description)
        _fallback_other()

    return txn, hint


def get_subcategory(
    description: str,
    txn: ParsedTransaction,
    subcategory_hint: DescriptionHint,
    state: ClassificationDataState,
) -> ParsedTransaction:
    desc = description.casefold()
    category: CategoryHint | str | None = txn.category_name
    sub_hint = subcategory_hint.get("type")

    sub_name: str | None = None

    if category == "Bills & Utilities":
        if not subcategory_hint["has_pipe"] or sub_hint is None:
            return txn
        sub_name = sub_hint

    elif category == "Transfers":
        if not subcategory_hint["has_pipe"] or sub_hint is None:
            return txn
        first_words = desc.split("|", 1)[0].split()
        if "pos" in first_words:
            sub_name = "pos"
        else:
            return txn

    elif category == "Savings":
        if sub_hint is None:
            return txn
        sub_name = OPAY_SAVINGS_PRODUCTS_FOR_SUB_CAT.get(sub_hint)

    elif category == "Bank Charges & Taxes":
        if sub_hint is None:
            return txn
        sub_name = BANK_CHARGES_AND_FEES.get(sub_hint)

    elif category == "Loans & Debt":
        if sub_hint is None:
            return txn
        sub_name = LOANS.get(sub_hint)

    elif category == "Cashback & Rewards":
        if sub_hint is None:
            return txn
        sub_name = CASHBACKS.get(sub_hint)

    elif category == "Card Payments":
        if sub_hint is None:
            return txn
        sub_name = CARDS.get(sub_hint)

    else:
        return txn

    if not sub_name or not txn.category_id:
        return txn

    sub_name = sub_name.casefold()
    sub_cat = state.get_or_create_subcategory(name=sub_name, category_id=txn.category_id)
    txn.subcategory_id = sub_cat.id
    txn.subcategory_name = sub_cat.name

    return txn