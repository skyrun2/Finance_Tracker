from datetime import date, datetime, time, timedelta
from typing import Literal

from dateutil.relativedelta import relativedelta

PeriodType = Literal["day", "month", "year"]


def get_range(d: datetime | date, period_type: PeriodType = "day") -> tuple[datetime, datetime]:
    """Return the calendar bucket (start, end) that contains `d`."""
    target_date = d.date() if isinstance(d, datetime) else d

    if period_type == "year":
        start_d = date(target_date.year, 1, 1)
        end_d = date(target_date.year, 12, 31)
    elif period_type == "month":
        start_d = target_date.replace(day=1)
        end_d = start_d + relativedelta(months=1) - timedelta(days=1)
    else:
        start_d = end_d = target_date

    return datetime.combine(start_d, time.min), datetime.combine(end_d, time.max)