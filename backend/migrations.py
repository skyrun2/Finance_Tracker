"""Idempotent schema migration runner for SQLite and PostgreSQL.

Usage:
    python migrations.py
"""

import asyncio
from sqlalchemy import inspect, text

from app.database import engine
from app.core.logging import logger
from app.models import Base


def _get_existing_columns(sync_conn, table_name: str) -> set[str]:
    inspector = inspect(sync_conn)
    if not inspector.has_table(table_name):
        return set()
    return {col["name"] for col in inspector.get_columns(table_name)}


def _get_existing_indexes(sync_conn, table_name: str) -> set[str]:
    inspector = inspect(sync_conn)
    if not inspector.has_table(table_name):
        return set()
    return {idx["name"] for idx in inspector.get_indexes(table_name) if idx.get("name")}


def _run_migrations_sync(sync_conn) -> None:
    dialect = sync_conn.dialect.name

    # 1. Create any new tables (banks, providers, counterparties, counterparty_accounts, subcategories, etc.)
    Base.metadata.create_all(sync_conn)

    # 2. Drop removed columns from categories (type, icon, color)
    cat_cols = _get_existing_columns(sync_conn, "categories")
    for col in ("type", "icon", "color"):
        if col in cat_cols:
            sync_conn.execute(text(f"ALTER TABLE categories DROP COLUMN {col}"))
            logger.info("migration.column_dropped", table="categories", column=col)

    # 3. Add new columns to transactions if missing
    txn_cols = _get_existing_columns(sync_conn, "transactions")
    new_txn_columns = {
        "subcategory_id": "VARCHAR(36) REFERENCES subcategories(id)",
        "counterparty_id": "VARCHAR(36) REFERENCES counterparties(id)",
        "counterparty_account_id": "VARCHAR(36) REFERENCES counterparty_accounts(id)",
        "provider_id": "VARCHAR(36) REFERENCES providers(id)",
        "is_internal": "BOOLEAN NOT NULL DEFAULT FALSE",
    }
    for col, col_def in new_txn_columns.items():
        if col not in txn_cols:
            sync_conn.execute(text(f"ALTER TABLE transactions ADD COLUMN {col} {col_def}"))
            logger.info("migration.column_added", table="transactions", column=col)

    # 4. Make transactions.balance nullable & set default on providers.provider_type (PostgreSQL)
    if dialect == "postgresql":
        sync_conn.execute(text("ALTER TABLE transactions ALTER COLUMN balance DROP NOT NULL"))
        sync_conn.execute(
            text("ALTER TABLE providers ALTER COLUMN provider_type SET DEFAULT 'BILLER'")
        )
        logger.info("migration.postgres_constraints_updated")
    elif dialect == "sqlite":
        # SQLite only enforces NOT NULL on balance if the table was created before this change;
        # rebuild transactions table safely if balance is still NOT NULL.
        inspector = inspect(sync_conn)
        bal_col = next(
            (c for c in inspector.get_columns("transactions") if c["name"] == "balance"),
            None,
        )
        if bal_col and not bal_col.get("nullable", True):
            sync_conn.execute(text("PRAGMA foreign_keys=OFF"))
            sync_conn.execute(text("ALTER TABLE transactions RENAME TO _transactions_old"))
            Base.metadata.tables["transactions"].create(sync_conn)
            common_cols = [
                c["name"]
                for c in inspector.get_columns("_transactions_old")
                if c["name"] in _get_existing_columns(sync_conn, "transactions")
            ]
            cols_csv = ", ".join(common_cols)
            sync_conn.execute(
                text(f"INSERT INTO transactions ({cols_csv}) SELECT {cols_csv} FROM _transactions_old")
            )
            sync_conn.execute(text("DROP TABLE _transactions_old"))
            sync_conn.execute(text("PRAGMA foreign_keys=ON"))
            logger.info("migration.sqlite_transactions_rebuilt_nullable_balance")

    # 5. Create composite & lookup indexes if missing
    indexes_to_create = [
        ("transactions", "ix_transactions_account_date", "account_id, transaction_date"),
        ("transactions", "ix_transactions_category_date", "category_id, transaction_date"),
        ("transactions", "ix_transactions_subcategory_id", "subcategory_id"),
        ("transactions", "ix_transactions_counterparty_id", "counterparty_id"),
        ("transactions", "ix_transactions_provider_id", "provider_id"),
        ("transactions", "ix_transactions_external_id", "external_id"),
        ("transactions", "ix_transactions_type", "type"),
        ("transactions", "ix_transactions_transaction_date", "transaction_date"),
        ("subcategories", "ix_subcategories_category_id", "category_id"),
        ("counterparties", "ix_counterparties_name", "name"),
        ("counterparty_accounts", "ix_counterparty_accounts_counterparty_id", "counterparty_id"),
        ("counterparty_accounts", "ix_counterparty_accounts_identifier", "identifier"),
    ]
    for table_name, index_name, columns_sql in indexes_to_create:
        existing_indexes = _get_existing_indexes(sync_conn, table_name)
        if index_name not in existing_indexes:
            sync_conn.execute(
                text(f"CREATE INDEX IF NOT EXISTS {index_name} ON {table_name} ({columns_sql})")
            )
            logger.info("migration.index_created", table=table_name, index=index_name)


async def main() -> None:
    try:
        async with engine.begin() as conn:
            await conn.run_sync(_run_migrations_sync)
        logger.info("migration.completed")
        print("Successful Migration")
    except Exception as e:
        logger.error("migration.failed", error=str(e), exc_info=True)
        raise
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())