import asyncio
import json
import sys
from pathlib import Path
from urllib.parse import urlsplit

from app.main import app

STATIC_REQUESTS = [
    "/api/health",
    "/api/v1/accounts",
    "/api/v1/accounts/missing-id",
    "/api/v1/categories",
    "/api/v1/categories?month=3&year=2026",
    "/api/v1/categories/missing-id",
    "/api/v1/goals",
    "/api/v1/goals/missing-id",
    "/api/v1/transactions?page=1&per_page=10",
    "/api/v1/transactions?page=2&per_page=5",
    "/api/v1/transactions?type=EXPENSE&per_page=5",
    "/api/v1/transactions?type=INCOME&per_page=5",
    "/api/v1/transactions?uncategorized_only=true&per_page=5",
    "/api/v1/transactions?months=3&per_page=5",
    "/api/v1/transactions?days=30&per_page=5",
    "/api/v1/transactions?search=a&per_page=5",
    "/api/v1/transactions?is_internal=true&per_page=5",
    "/api/v1/transactions?page=0",
    "/api/v1/transactions/filters/options",
    "/api/v1/transactions/missing-id",
    "/api/v1/investments",
    "/api/v1/investments/history",
    "/api/v1/investments/history?months=3",
    "/api/v1/investments/flows",
    "/api/v1/investments/flows?months=6",
    "/api/v1/investments/flows?months=0",
    "/api/v1/savings",
    "/api/v1/savings?months=3",
    "/api/v1/dashboard/summary",
    "/api/v1/dashboard/summary?months=3",
    "/api/v1/dashboard/summary?get_all=true",
    "/api/v1/dashboard/category-breakdown",
    "/api/v1/dashboard/category-breakdown?months=3&txn_type=INCOME",
    "/api/v1/dashboard/category-breakdown?get_all=true&exclude_internal=true",
    "/api/v1/dashboard/external-flow",
    "/api/v1/dashboard/external-flow?months=3",
    "/api/v1/dashboard/external-flow?get_all=true",
    "/api/v1/dashboard/monthly-history",
    "/api/v1/dashboard/monthly-history?months=3",
    "/api/v1/dashboard/daily-history?days=5",
    "/api/v1/dashboard/yearly-history?years=2",
    "/api/v1/imports",
    "/api/v1/imports?page=1&per_page=5",
    "/api/v1/imports/missing-id",
]

DYNAMIC_REQUESTS = [
    ("/api/v1/accounts", "/api/v1/accounts/{}"),
    ("/api/v1/categories", "/api/v1/categories/{}"),
    ("/api/v1/goals", "/api/v1/goals/{}"),
    ("/api/v1/transactions?page=1&per_page=10", "/api/v1/transactions/{}"),
    ("/api/v1/imports", "/api/v1/imports/{}"),
]


async def call(method, url):
    parts = urlsplit(url)
    scope = {
        "type": "http",
        "asgi": {"version": "3.0"},
        "http_version": "1.1",
        "method": method,
        "scheme": "http",
        "path": parts.path,
        "raw_path": parts.path.encode(),
        "query_string": parts.query.encode(),
        "headers": [(b"host", b"testserver")],
        "client": ("127.0.0.1", 1234),
        "server": ("testserver", 80),
    }
    body_parts = []
    state = {"status": None, "sent": False}

    async def receive():
        if not state["sent"]:
            state["sent"] = True
            return {"type": "http.request", "body": b"", "more_body": False}
        return {"type": "http.disconnect"}

    async def send(message):
        if message["type"] == "http.response.start":
            state["status"] = message["status"]
        elif message["type"] == "http.response.body":
            body_parts.append(message.get("body", b""))

    await app(scope, receive, send)
    raw = b"".join(body_parts)
    try:
        payload = json.loads(raw) if raw else None
    except ValueError:
        payload = raw.decode(errors="replace")
    return state["status"], payload


def first_id(payload):
    rows = payload.get("data") if isinstance(payload, dict) else payload
    if isinstance(rows, list) and rows and isinstance(rows[0], dict):
        return rows[0].get("id")
    return None


async def capture(label):
    results = {}
    for path in STATIC_REQUESTS:
        status, body = await call("GET", path)
        results[path] = {"status": status, "body": body}

    for list_path, detail_template in DYNAMIC_REQUESTS:
        item_id = first_id(results[list_path]["body"])
        if item_id:
            detail_path = detail_template.format(item_id)
            status, body = await call("GET", detail_path)
            results[detail_path] = {"status": status, "body": body}

    Path(f"smoke_{label}.json").write_text(
        json.dumps(results, indent=1, sort_keys=True, default=str),
        encoding="utf-8",
    )
    ok_count = sum(1 for r in results.values() if r["status"] == 200)
    print(f"captured {len(results)} requests, {ok_count} returned 200 -> smoke_{label}.json")
    for path, result in results.items():
        print(result["status"], path)


def compare():
    before = json.loads(Path("smoke_before.json").read_text(encoding="utf-8"))
    after = json.loads(Path("smoke_after.json").read_text(encoding="utf-8"))
    differences = [
        path
        for path in sorted(set(before) | set(after))
        if before.get(path) != after.get(path)
    ]
    print(f"{len(before)} before, {len(after)} after, {len(differences)} differing")
    for path in differences:
        print("DIFF", path)


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "before"
    if mode == "compare":
        compare()
    else:
        asyncio.run(capture(mode))