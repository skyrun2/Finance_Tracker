import time

from fastapi import Request
from fastapi.responses import JSONResponse

from app.core.logging import logger


async def log_requests_middleware(request: Request, call_next):
    start = time.perf_counter()
    try:
        response = await call_next(request)
    except Exception as exc:
        duration_ms = round((time.perf_counter() - start) * 1000, 2)
        logger.error(
            "http.unhandled_exception",
            method=request.method,
            path=request.url.path,
            duration_ms=duration_ms,
            error=str(exc),
            exc_info=True,
        )
        return JSONResponse(status_code=500, content={"detail": str(exc)})

    duration_ms = round((time.perf_counter() - start) * 1000, 2)
    log_fn = (
        logger.error
        if response.status_code >= 500
        else (logger.warn if response.status_code >= 400 else logger.info)
    )
    log_fn(
        "http.request",
        method=request.method,
        path=request.url.path,
        status=response.status_code,
        duration_ms=duration_ms,
    )
    return response