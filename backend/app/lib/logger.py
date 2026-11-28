import json
import logging
from datetime import datetime, timezone
from logging.handlers import RotatingFileHandler
from pathlib import Path
from typing import Any


LOG_DIR = Path("logs")
LOG_DIR.mkdir(parents=True, exist_ok=True)

_LEVEL_COLORS = {
    "DEBUG": "\033[36m",
    "INFO": "\033[32m",
    "WARNING": "\033[33m",
    "ERROR": "\033[31m",
}
_RESET = "\033[0m"


class _JsonFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        payload: dict[str, Any] = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "level": record.levelname.lower(),
            "event": record.getMessage(),
        }
        meta = getattr(record, "meta", None)
        if isinstance(meta, dict) and meta:
            payload["meta"] = meta
        if record.exc_info:
            payload["exception"] = self.formatException(record.exc_info)
        return json.dumps(payload, default=str)


class _ConsoleFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        ts = datetime.now().strftime("%H:%M:%S")
        color = _LEVEL_COLORS.get(record.levelname, "")
        level_tag = f"{color}{record.levelname:<7}{_RESET}" if color else f"{record.levelname:<7}"
        meta = getattr(record, "meta", None)
        meta_str = ""
        if isinstance(meta, dict) and meta:
            meta_str = " " + " ".join(f"{k}={v!r}" for k, v in meta.items())
        base = f"[{ts}] {level_tag} {record.getMessage()}{meta_str}"
        if record.exc_info:
            base += "\n" + self.formatException(record.exc_info)
        return base


class AppLogger:
    """Lightweight Winston-style structured logger with console & rotating file transports."""

    def __init__(self, name: str = "finance_tracker") -> None:
        self._logger = logging.getLogger(name)
        self._logger.setLevel(logging.DEBUG)
        self._logger.propagate = False

        if not self._logger.handlers:
            console = logging.StreamHandler()
            console.setLevel(logging.INFO)
            console.setFormatter(_ConsoleFormatter())

            app_file = RotatingFileHandler(
                LOG_DIR / "app.log", maxBytes=5_000_000, backupCount=3, encoding="utf-8"
            )
            app_file.setLevel(logging.DEBUG)
            app_file.setFormatter(_JsonFormatter())

            error_file = RotatingFileHandler(
                LOG_DIR / "error.log", maxBytes=5_000_000, backupCount=3, encoding="utf-8"
            )
            error_file.setLevel(logging.ERROR)
            error_file.setFormatter(_JsonFormatter())

            self._logger.addHandler(console)
            self._logger.addHandler(app_file)
            self._logger.addHandler(error_file)

    def debug(self, event: str, **meta: Any) -> None:
        self._logger.debug(event, extra={"meta": meta})

    def info(self, event: str, **meta: Any) -> None:
        self._logger.info(event, extra={"meta": meta})

    def warn(self, event: str, **meta: Any) -> None:
        self._logger.warning(event, extra={"meta": meta})

    def error(self, event: str, exc_info: bool = False, **meta: Any) -> None:
        self._logger.error(event, exc_info=exc_info, extra={"meta": meta})


logger = AppLogger()