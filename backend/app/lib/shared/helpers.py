from datetime import datetime,date,time,timedelta
from dateutil.relativedelta import relativedelta
from app.lib.types import Date_type



def get_range(d: datetime | date, type: Date_type = "day") -> tuple[datetime, datetime]:
    """Return the calendar bucket (start, end) that contains `d`."""
    d = d.date() if isinstance(d, datetime) else d

    if type == "year":
        start_d = date(d.year, 1, 1)
        end_d = date(d.year, 12, 31)
    elif type == "month":
        start_d = d.replace(day=1)
        end_d = start_d + relativedelta(months=1) - timedelta(days=1)
    else:  # day
        start_d = end_d = d

    return datetime.combine(start_d, time.min), datetime.combine(end_d, time.max)