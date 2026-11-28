from fastapi import Query


async def get_pagination_params(
    page: int = Query(1, ge=1),
    per_page: int = Query(50, ge=1, le=200),
):
    return {"page": page, "per_page": per_page}