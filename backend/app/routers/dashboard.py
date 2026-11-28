from datetime import date, datetime, timedelta,time
from dateutil.relativedelta import relativedelta
from decimal import Decimal
import re
from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload


from app.database import get_db
from app.models import Account, Category, Subcategory, Transaction
from app.schemas import (
    BalanceSnapshotResponse,
    CategoryBreakdownItem,
    DashboardSummary,
    MonthlyHistoryPoint,
    SubcategoryBreakdownItem,
    TransactionResponse,
)
from app.lib.types import Get_inc_exp_save, Get_inc_exp_inv, Date_type, Open_close_bal
from app.lib.shared.db_components import get_inc_exp_save, get_last_trans,get_first_trans, get_open_close_bal
from app.lib.shared.helpers import get_range



router = APIRouter(prefix="/api/v1/dashboard", tags=["dashboard"])



@router.get("/summary", response_model=DashboardSummary)
async def get_summary(
    start_date: datetime|None = Query(None),
    end_date: datetime|None = Query(None),
    months: int | None = Query(None),
    years: int | None = Query(None),
    days: int | None = Query(None),
    get_all: bool = Query(False),
    db: AsyncSession = Depends(get_db),
):

    active_tx_accounts = select(Account.id).where(
        Account.is_active == True
    ).scalar_subquery()

    
    last_transaction: Transaction | None = await get_last_trans(db, active_tx_accounts)
    

    
    if last_transaction:
        ref_date = last_transaction.transaction_date
    else:
        ref_date = datetime.utcnow()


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
        db, active_tx_accounts, start=cycle_start,
        end=cycle_end, get_save=True, 
        get_all=get_all
    )

    ext_inc_exp: Get_inc_exp_save = await get_inc_exp_save(
        db, active_tx_accounts, start=cycle_start,
        end=cycle_end, get_save=False, exclude_internal=True,
        get_all=get_all
    )

    internal_total = await db.scalar(
        select(func.coalesce(func.sum(Transaction.amount), 0)).where(
            Transaction.account_id.in_(active_tx_accounts),
            Transaction.is_internal == True,
            Transaction.transaction_date >= cycle_start,
            Transaction.transaction_date <= cycle_end,
        )
    )

    total_transactions = await db.scalar(
        select(func.count(Transaction.id)).where(Transaction.account_id.in_(active_tx_accounts))
    ) or 0
    uncategorized_count = await db.scalar(
        select(func.count(Transaction.id)).where(
            Transaction.account_id.in_(active_tx_accounts),
            Transaction.category_id.is_(None),
        )
    ) or 0
    active_accounts_count = await db.scalar(
        select(func.count(Account.id)).where(Account.is_active == True)
    ) or 0
    earliest_date = await db.scalar(
        select(func.min(Transaction.transaction_date)).where(Transaction.account_id.in_(active_tx_accounts))
    )
    latest_date = last_transaction.transaction_date if last_transaction else None

    monthly_income = inc_exp_save["inc"]
    monthly_expense = inc_exp_save["exp"]
    balance_diff = Decimal(str(last_transaction.balance)) if (last_transaction and last_transaction.balance is not None) else Decimal("0")
    total_balance = balance_diff
    savings_balance = inc_exp_save["save"]

    recent_result = await db.execute(
        select(Transaction)
        .options(joinedload(Transaction.account), joinedload(Transaction.category))
        .where(Transaction.account_id.in_(active_tx_accounts))
        .order_by(Transaction.transaction_date.desc())
        .limit(10)
    )
    recent_txns = recent_result.unique().scalars().all()

    recent = []
    for t in recent_txns:
        resp = TransactionResponse.model_validate(t)
        resp.account_name = t.account.name if t.account else None
        resp.category_name = t.category.name if t.category else None
        recent.append(resp)

    expenses_by_cat = await db.execute(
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


@router.get("/category-breakdown", response_model=list[CategoryBreakdownItem])
async def get_category_breakdown(
    start_date: datetime|None = Query(None),
    end_date: datetime|None = Query(None),
    months: int | None = Query(None),
    years: int | None = Query(None),
    days: int | None = Query(None),
    get_all: bool = Query(False),
    txn_type: str = Query("EXPENSE"),
    exclude_internal: bool = Query(False),
    db: AsyncSession = Depends(get_db),
):
    active_tx_accounts = select(Account.id).where(Account.is_active == True).scalar_subquery()
    last_txn = await get_last_trans(db, active_tx_accounts)
    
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
        
    # if month and year:
    #     ref_date = datetime(year, month, 15)
    # elif last_tx:
    #     ref_date = last_tx.transaction_date
    # else:
    #     ref_date = datetime.utcnow()

    # cycle_start, cycle_end = get_range(ref_date, type="month")

    # if start_date and end_date:
    #     cycle_start, cycle_end = start_date, end_date

    filters = [
        Transaction.account_id.in_(active_tx_accounts),
        Transaction.type == txn_type,
        Transaction.transaction_date <= cycle_end,
    ]
    if get_all is False :
        filters.append(Transaction.transaction_date >= cycle_start) 
    if exclude_internal:
        filters.append(Transaction.is_internal == False)

    rows = (
        await db.execute(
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


@router.get("/external-flow", response_model=list[MonthlyHistoryPoint])
async def get_external_flow(
    start_date: datetime | None = Query(None),
    end_date: datetime | None = Query(None),
    months: int | None = Query(None),
    years: int | None = Query(None),
    days: int | None = Query(None),
    get_all: bool = Query(False),
    db: AsyncSession = Depends(get_db),
):
    active_tx_accounts = select(Account.id).where(
        Account.is_active == True
    ).scalar_subquery()

    last_trans = await get_last_trans(db, active_tx_accounts)
    if not last_trans:
        return []

    # ---------- DETERMINE DATE RANGE ----------
    if get_all:
        first_trans = await get_first_trans(db, active_tx_accounts)
        if not first_trans:
            return []
        cycle_start = first_trans.transaction_date
        cycle_end = last_trans.transaction_date
    elif start_date and end_date:
        cycle_start, cycle_end = start_date, end_date
    else:
        cycle_end = end_date or last_trans.transaction_date
        if days is not None:
            # days=7 -> 7 calendar days including the end day
            cycle_start = cycle_end - relativedelta(days=max(days - 1, 0))
        elif months is not None:
            cycle_start = cycle_end - relativedelta(months=months)
        elif years is not None:
            cycle_start = cycle_end - relativedelta(years=years)
        else:
            cycle_start = cycle_end - relativedelta(days=29)

    # Normalize to full days so the first/last buckets aren't cut mid-day
    cycle_start = datetime.combine(cycle_start.date(), time.min)
    cycle_end = datetime.combine(cycle_end.date(), time.max)

    # ---------- DETERMINE INTERVAL TYPE ----------
    duration_days = (cycle_end - cycle_start).days
    if duration_days > 730:
        date_type, delta = "year", relativedelta(years=1)
    elif duration_days > 31:
        date_type, delta = "month", relativedelta(months=1)
    else:
        date_type, delta = "day", relativedelta(days=1)

    # ---------- BUILD BUCKETS ----------
    result = []
    # Align to the start of the first bucket (1 Jan / 1st of month / the day)
    current, _ = get_range(cycle_start, date_type)

    while current <= cycle_end:
        bucket_start, bucket_end = get_range(current, date_type)

        # Keep buckets within the requested range
        start = max(bucket_start, cycle_start)
        end = min(bucket_end, cycle_end)

        inc_exp = await get_inc_exp_save(
            db=db,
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

@router.get("/monthly-history", response_model=list[MonthlyHistoryPoint])
async def get_monthly_history(
    start_date = Query(""),
    months: int = Query(6),
    
    db: AsyncSession = Depends(get_db),
):
    active_tx_accounts = select(Account.id).where(
        Account.is_active == True
    ).scalar_subquery()
    print(start_date)
    start_date_pattern = r"^\d{2}-\d{2}-\d{4}$"
    is_valid_start_date = bool(re.fullmatch(start_date_pattern,start_date))
    last_trans: Transaction | None = await get_last_trans(db, active_tx_accounts)
    selected_date = (
        datetime.strptime(start_date, "%m-%d-%Y").date()
        if is_valid_start_date
        else (last_trans.transaction_date if last_trans else datetime.utcnow().date())
    )

    result = []
    
    for i in range(months - 1, -1, -1):
        
        current_date = selected_date - relativedelta(months=i)
        d = current_date.day
        m = current_date.month
        y = current_date.year

        start, end = get_range(current_date,type="month")
        
        open_close :Open_close_bal = await get_open_close_bal(db,active_tx_accounts,start,end)
        
    
        inc_exp:Get_inc_exp_save =  await get_inc_exp_save(db,active_tx_accounts,start,end)
        
        result.append(
            MonthlyHistoryPoint(
                day=d,
                month=m,
                year=y,
                income=inc_exp["inc"],
                expense=inc_exp["exp"],
                open_balance=open_close["open"],
                close_balance=open_close["close"],
            )
        )
        
        
    return result

@router.get("/daily-history", response_model=list[MonthlyHistoryPoint])
async def get_daily_history(
    start_date: str = Query(""),
    days: int = Query(30),
    db: AsyncSession = Depends(get_db),
):
    print(days)
    active_tx_accounts = select(Account.id).where(
        Account.is_active == True
    ).scalar_subquery()

    
    start_date_pattern = r"^\d{2}-\d{2}-\d{4}$"
    is_valid_start_date = bool(re.fullmatch(start_date_pattern,start_date))

    last_trans: Transaction | None = await get_last_trans(db, active_tx_accounts)
    selected_date = (
        datetime.strptime(start_date, "%m-%d-%Y").date()
        if is_valid_start_date
        else (last_trans.transaction_date if last_trans else datetime.utcnow().date())
    )
    
    
    result = []
    
    for i in range(days - 1, -1, -1):
        current_date = selected_date - timedelta(days=i)

        d = current_date.day
        m = current_date.month
        y = current_date.year

        start, end = get_range(current_date,type="day")
        print(start,end)
        open_close : Open_close_bal= await get_open_close_bal(db=db,active_tx_accounts=active_tx_accounts,start=start,end=end)
        inc_exp: Get_inc_exp_save =  await  get_inc_exp_save(db=db,active_tx_accounts= active_tx_accounts,start=start, end=end)
        
        
        result.append(
            MonthlyHistoryPoint(
                day=d,
                month=m,
                year=y,
                income=inc_exp["inc"],
                expense=inc_exp["exp"],
                open_balance=open_close["open"],
                close_balance=open_close["close"]
            )
        )
    return result

@router.get("/yearly-history", response_model=list[MonthlyHistoryPoint])
async def get_yearly_history(
    years: int = Query(5, ge=1, le=30),
    start_date: str = Query(""),
    db: AsyncSession = Depends(get_db),
):
    active_tx_accounts = select(Account.id).where(
        Account.is_active == True
    ).scalar_subquery()

    start_date_pattern = r"^\d{2}-\d{2}-\d{4}$"
    is_valid_start_date = bool(re.fullmatch(start_date_pattern, start_date))

    last_trans: Transaction | None = await get_last_trans(db, active_tx_accounts)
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
            db=db, active_tx_accounts=active_tx_accounts, start=start, end=end
        )
        inc_exp: Get_inc_exp_save = await get_inc_exp_save(
            db=db, active_tx_accounts=active_tx_accounts, start=start, end=end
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