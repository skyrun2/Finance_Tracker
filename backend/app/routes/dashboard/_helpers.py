import re
from datetime import datetime, time, timedelta
from decimal import Decimal

from dateutil.relativedelta import relativedelta
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.lib.shared.db_components import (
    get_first_trans,
    get_inc_exp_save,
    get_last_trans,
    get_open_close_bal,
)
from app.lib.shared.helpers import get_range
from app.lib.types import Get_inc_exp_save, Open_close_bal
from app.models import Account, Category, Subcategory, Transaction
from app.routes.dashboard.schemas import (
    CategoryBreakdownItem,
    DashboardSummary,
    MonthlyHistoryPoint,
    RecentTransactionResponse,
    SubcategoryBreakdownItem,
)

_START_DATE_PATTERN = r"^\d{2}-\d{2}-\d{4}$"


def _active_accounts_subquery():
    return select(Account.id).where(Account.is_active == True).scalar_subquery()  # noqa: E712


async def build_dashboard_summary(
    session: AsyncSession,
    *,
    start_date: datetime | None = None,
    end_date: datetime | None = None,
    months: int | None = None,
    years: int | None = None,
    days: int | None = None,
    get_all: bool = False,
) -> DashboardSummary:
    active_tx_accounts = _active_accounts_subquery()
    last_transaction: Transaction | None = await get_last_trans(session, active_tx_accounts)

    ref_date = last_transaction.transaction_date if last_transaction else datetime.utcnow()
    cycle_start, cycle_end = get_range(ref_date, type="month")

    if start_date and end_date:
        cycle_start, cycle_end = start_date, end_date
    elif days or months or years:
        cycle_end = last_transaction.transaction_date
        if days:
            cycle_start = cycle_end - timedelta(days=days)
        elif months:
            cycle_start = cycle_end - relativedelta(months=months)
        elif years:
            cycle_start = cycle_end - relativedelta(years=years)

    inc_exp_save: Get_inc_exp_save = await get_inc_exp_save(
        session,
        active_tx_accounts,
        start=cycle_start,
        end=cycle_end,
        get_save=True,
        get_all=get_all,
    )

    ext_inc_exp: Get_inc_exp_save = await get_inc_exp_save(
        session,
        active_tx_accounts,
        start=cycle_start,
        end=cycle_end,
        get_save=False,
        exclude_internal=True,
        get_all=get_all,
    )

    internal_total = await session.scalar(
        select(func.coalesce(func.sum(Transaction.amount), 0)).where(
            Transaction.account_id.in_(active_tx_accounts),
            Transaction.is_internal == True,  # noqa: E712
            Transaction.transaction_date >= cycle_start,
            Transaction.transaction_date <= cycle_end,
        )
    )

    total_transactions = (
        await session.scalar(
            select(func.count(Transaction.id)).where(
                Transaction.account_id.in_(active_tx_accounts)
            )
        )
        or 0
    )
    uncategorized_count = (
        await session.scalar(
            select(func.count(Transaction.id)).where(
                Transaction.account_id.in_(active_tx_accounts),
                Transaction.category_id.is_(None),
            )
        )
        or 0
    )
    active_accounts_count = (
        await session.scalar(
            select(func.count(Account.id)).where(Account.is_active == True)  # noqa: E712
        )
        or 0
    )
    earliest_date = await session.scalar(
        select(func.min(Transaction.transaction_date)).where(
            Transaction.account_id.in_(active_tx_accounts)
        )
    )
    latest_date = last_transaction.transaction_date if last_transaction else None

    monthly_income = inc_exp_save["inc"]
    monthly_expense = inc_exp_save["exp"]
    balance_diff = (
        Decimal(str(last_transaction.balance))
        if (last_transaction and last_transaction.balance is not None)
        else Decimal("0")
    )
    total_balance = balance_diff
    savings_balance = inc_exp_save["save"]

    recent_result = await session.execute(
        select(Transaction)
        .options(joinedload(Transaction.account), joinedload(Transaction.category))
        .where(Transaction.account_id.in_(active_tx_accounts))
        .order_by(Transaction.transaction_date.desc())
        .limit(10)
    )
    recent_txns = recent_result.unique().scalars().all()

    recent = []
    for t in recent_txns:
        resp = RecentTransactionResponse.model_validate(t)
        resp.account_name = t.account.name if t.account else None
        resp.category_name = t.category.name if t.category else None
        recent.append(resp)

    expenses_by_cat = await session.execute(
        select(
            Category.name,
            func.coalesce(func.sum(Transaction.amount), 0).label("total"),
        )
        .join(Transaction, Transaction.category_id == Category.id, isouter=True)
        .where(
            Transaction.type == "EXPENSE",
            Transaction.account_id.in_(active_tx_accounts),
            Transaction.transaction_date >= cycle_start,
            Transaction.transaction_date <= cycle_end,
        )
        .group_by(Category.name)
        .order_by(func.sum(Transaction.amount).desc())
    )
    expenses_data = [{"name": row[0], "total": str(row[1])} for row in expenses_by_cat]

    return DashboardSummary(
        total_balance=total_balance,
        monthly_income=monthly_income,
        monthly_expense=monthly_expense,
        balance_diff=balance_diff,
        investment_balance=savings_balance,
        savings_balance=savings_balance,
        external_income=ext_inc_exp["inc"],
        external_expense=ext_inc_exp["exp"],
        internal_transfers=Decimal(str(internal_total or 0)),
        total_transactions=total_transactions,
        uncategorized_count=uncategorized_count,
        active_accounts_count=active_accounts_count,
        earliest_date=earliest_date,
        latest_date=latest_date,
        active_month=ref_date.month,
        active_year=ref_date.year,
        recent_transactions=recent,
        expenses_by_category=expenses_data,
    )


async def build_category_breakdown(
    session: AsyncSession,
    *,
    start_date: datetime | None = None,
    end_date: datetime | None = None,
    months: int | None = None,
    years: int | None = None,
    days: int | None = None,
    get_all: bool = False,
    txn_type: str = "EXPENSE",
    exclude_internal: bool = False,
) -> list[CategoryBreakdownItem]:
    active_tx_accounts = _active_accounts_subquery()
    last_txn = await get_last_trans(session, active_tx_accounts)
    cycle_end = last_txn.transaction_date

    if start_date and end_date:
        cycle_start, cycle_end = start_date, end_date
    elif days or months or years:
        if days:
            cycle_start = cycle_end - timedelta(days=days)
        elif months:
            cycle_start = cycle_end - relativedelta(months=months)
        elif years:
            cycle_start = cycle_end - relativedelta(years=years)

    filters = [
        Transaction.account_id.in_(active_tx_accounts),
        Transaction.type == txn_type,
        Transaction.transaction_date <= cycle_end,
    ]
    if get_all is False:
        filters.append(Transaction.transaction_date >= cycle_start)
    if exclude_internal:
        filters.append(Transaction.is_internal == False)  # noqa: E712

    rows = (
        await session.execute(
            select(
                Category.id.label("cat_id"),
                func.coalesce(Category.name, "Uncategorized").label("cat_name"),
                Subcategory.id.label("sub_id"),
                func.coalesce(Subcategory.name, "General").label("sub_name"),
                func.coalesce(func.sum(Transaction.amount), 0).label("total"),
                func.count(Transaction.id).label("count"),
            )
            .outerjoin(Category, Transaction.category_id == Category.id)
            .outerjoin(Subcategory, Transaction.subcategory_id == Subcategory.id)
            .where(*filters)
            .group_by(Category.id, Category.name, Subcategory.id, Subcategory.name)
            .order_by(func.sum(Transaction.amount).desc())
        )
    ).all()

    grouped: dict[str, CategoryBreakdownItem] = {}
    grand_total = Decimal("0")

    for row in rows:
        key = row.cat_id or "__uncategorized__"
        amt = Decimal(str(row.total or 0))
        cnt = int(row.count or 0)
        grand_total += amt

        if key not in grouped:
            grouped[key] = CategoryBreakdownItem(
                id=row.cat_id,
                name=row.cat_name,
                total=Decimal("0"),
                count=0,
                percentage=0.0,
                subcategories=[],
            )
        grouped[key].total += amt
        grouped[key].count += cnt
        grouped[key].subcategories.append(
            SubcategoryBreakdownItem(
                id=row.sub_id,
                name=row.sub_name,
                total=amt,
                count=cnt,
            )
        )

    items = sorted(grouped.values(), key=lambda x: x.total, reverse=True)
    for item in items:
        item.percentage = round(float(item.total / grand_total * 100), 1) if grand_total > 0 else 0.0
        item.subcategories.sort(key=lambda s: s.total, reverse=True)

    return items


async def build_external_flow(
    session: AsyncSession,
    *,
    start_date: datetime | None = None,
    end_date: datetime | None = None,
    months: int | None = None,
    years: int | None = None,
    days: int | None = None,
    get_all: bool = False,
) -> list[MonthlyHistoryPoint]:
    active_tx_accounts = _active_accounts_subquery()
    last_trans = await get_last_trans(session, active_tx_accounts)
    if not last_trans:
        return []

    if get_all:
        first_trans = await get_first_trans(session, active_tx_accounts)
        if not first_trans:
            return []
        cycle_start = first_trans.transaction_date
        cycle_end = last_trans.transaction_date
    elif start_date and end_date:
        cycle_start, cycle_end = start_date, end_date
    else:
        cycle_end = end_date or last_trans.transaction_date
        if days is not None:
            cycle_start = cycle_end - relativedelta(days=max(days - 1, 0))
        elif months is not None:
            cycle_start = cycle_end - relativedelta(months=months)
        elif years is not None:
            cycle_start = cycle_end - relativedelta(years=years)
        else:
            cycle_start = cycle_end - relativedelta(days=29)

    cycle_start = datetime.combine(cycle_start.date(), time.min)
    cycle_end = datetime.combine(cycle_end.date(), time.max)

    duration_days = (cycle_end - cycle_start).days
    if duration_days > 730:
        date_type, delta = "year", relativedelta(years=1)
    elif duration_days > 31:
        date_type, delta = "month", relativedelta(months=1)
    else:
        date_type, delta = "day", relativedelta(days=1)

    result = []
    current, _ = get_range(cycle_start, date_type)

    while current <= cycle_end:
        bucket_start, bucket_end = get_range(current, date_type)
        start = max(bucket_start, cycle_start)
        end = min(bucket_end, cycle_end)

        inc_exp = await get_inc_exp_save(
            db=session,
            active_tx_accounts=active_tx_accounts,
            start=start,
            end=end,
        )

        result.append(
            MonthlyHistoryPoint(
                day=bucket_start.day,
                month=bucket_start.month,
                year=bucket_start.year,
                income=inc_exp["inc"],
                expense=inc_exp["exp"],
                open_balance=Decimal(0),
                close_balance=Decimal(0),
            )
        )

        current += delta

    return result


async def build_monthly_history(
    session: AsyncSession,
    *,
    start_date: str = "",
    months: int = 6,
) -> list[MonthlyHistoryPoint]:
    active_tx_accounts = _active_accounts_subquery()
    is_valid_start_date = bool(re.fullmatch(_START_DATE_PATTERN, start_date))
    last_trans: Transaction | None = await get_last_trans(session, active_tx_accounts)
    selected_date = (
        datetime.strptime(start_date, "%m-%d-%Y").date()
        if is_valid_start_date
        else (last_trans.transaction_date if last_trans else datetime.utcnow().date())
    )

    result = []
    for i in range(months - 1, -1, -1):
        current_date = selected_date - relativedelta(months=i)
        start, end = get_range(current_date, type="month")
        open_close: Open_close_bal = await get_open_close_bal(
            session, active_tx_accounts, start, end
        )
        inc_exp: Get_inc_exp_save = await get_inc_exp_save(
            session, active_tx_accounts, start, end
        )

        result.append(
            MonthlyHistoryPoint(
                day=current_date.day,
                month=current_date.month,
                year=current_date.year,
                income=inc_exp["inc"],
                expense=inc_exp["exp"],
                open_balance=open_close["open"],
                close_balance=open_close["close"],
            )
        )

    return result


async def build_daily_history(
    session: AsyncSession,
    *,
    start_date: str = "",
    days: int = 30,
) -> list[MonthlyHistoryPoint]:
    active_tx_accounts = _active_accounts_subquery()
    is_valid_start_date = bool(re.fullmatch(_START_DATE_PATTERN, start_date))
    last_trans: Transaction | None = await get_last_trans(session, active_tx_accounts)
    selected_date = (
        datetime.strptime(start_date, "%m-%d-%Y").date()
        if is_valid_start_date
        else (last_trans.transaction_date if last_trans else datetime.utcnow().date())
    )

    result = []
    for i in range(days - 1, -1, -1):
        current_date = selected_date - timedelta(days=i)
        start, end = get_range(current_date, type="day")
        open_close: Open_close_bal = await get_open_close_bal(
            db=session, active_tx_accounts=active_tx_accounts, start=start, end=end
        )
        inc_exp: Get_inc_exp_save = await get_inc_exp_save(
            db=session, active_tx_accounts=active_tx_accounts, start=start, end=end
        )

        result.append(
            MonthlyHistoryPoint(
                day=current_date.day,
                month=current_date.month,
                year=current_date.year,
                income=inc_exp["inc"],
                expense=inc_exp["exp"],
                open_balance=open_close["open"],
                close_balance=open_close["close"],
            )
        )

    return result


async def build_yearly_history(
    session: AsyncSession,
    *,
    years: int = 5,
    start_date: str = "",
) -> list[MonthlyHistoryPoint]:
    active_tx_accounts = _active_accounts_subquery()
    is_valid_start_date = bool(re.fullmatch(_START_DATE_PATTERN, start_date))
    last_trans: Transaction | None = await get_last_trans(session, active_tx_accounts)
    selected_date = (
        datetime.strptime(start_date, "%m-%d-%Y").date()
        if is_valid_start_date
        else (last_trans.transaction_date.date() if last_trans else datetime.utcnow().date())
    )

    result = []
    for i in range(years - 1, -1, -1):
        target_year = selected_date.year - i
        start = datetime(target_year, 1, 1, 0, 0, 0)
        end = datetime(target_year, 12, 31, 23, 59, 59)

        open_close: Open_close_bal = await get_open_close_bal(
            db=session, active_tx_accounts=active_tx_accounts, start=start, end=end
        )
        inc_exp: Get_inc_exp_save = await get_inc_exp_save(
            db=session, active_tx_accounts=active_tx_accounts, start=start, end=end
        )

        result.append(
            MonthlyHistoryPoint(
                day=31,
                month=12,
                year=target_year,
                income=inc_exp["inc"],
                expense=inc_exp["exp"],
                open_balance=open_close["open"],
                close_balance=open_close["close"],
            )
        )

    return result