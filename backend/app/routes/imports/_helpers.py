import os
import uuid
from pathlib import Path

import anyio
from fastapi import UploadFile
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.exceptions import (
    DuplicateImportError,
    FileTooLargeError,
    PdfExtractionError,
    ResourceNotFoundError,
    UnsupportedFileFormatError,
)
from app.models import Account, Import, Transaction
from app.services.etl.pipeline import compute_checksum, process_import, run_pipeline
from app.services.pdf_import.pdf_pipeline import build_preview, confirm_import, process_pdf

ALLOWED_EXTENSIONS = {"csv", "xlsx", "xls", "pdf"}


def _resolve_upload_path(raw_path: str) -> Path:
    upload_root = Path(settings.UPLOAD_DIR).resolve()
    resolved = Path(raw_path).resolve()
    if not resolved.is_relative_to(upload_root):
        raise ResourceNotFoundError("File not found")
    return resolved


def _serialize_import_record(
    record: Import,
    transaction_count: int,
    *,
    include_error_log: bool = False,
) -> dict:
    payload = {
        "id": record.id,
        "account_id": record.account_id,
        "filename": record.original_filename,
        "file_type": record.file_type,
        "status": record.status,
        "total_rows": record.total_rows,
        "processed_rows": record.processed_rows,
        "error_rows": record.error_rows,
        "summary": record.summary,
        "created_at": record.created_at,
        "completed_at": record.completed_at,
        "transaction_count": transaction_count,
    }
    if include_error_log:
        payload["error_log"] = record.error_log
    return payload


async def fetch_active_account(session: AsyncSession, account_id: str) -> Account | None:
    account = await session.get(Account, account_id)
    if not account or not account.is_active:
        return None
    return account


async def save_uploaded_file(
    file: UploadFile,
    allowed_extensions: set[str] = ALLOWED_EXTENSIONS,
) -> tuple[str, str, bytes]:
    ext = Path(file.filename or "").suffix.lower().lstrip(".")
    if ext not in allowed_extensions:
        allowed_label = ", ".join(sorted(e.upper() for e in allowed_extensions))
        raise UnsupportedFileFormatError(f"Format '{ext}' not supported. Use {allowed_label}.")

    upload_dir = Path(settings.UPLOAD_DIR)
    upload_dir.mkdir(parents=True, exist_ok=True)
    unique_name = f"{uuid.uuid4()}.{ext}"
    file_path = upload_dir / unique_name

    content = await file.read()
    if len(content) > settings.MAX_UPLOAD_SIZE:
        raise FileTooLargeError()

    await anyio.to_thread.run_sync(file_path.write_bytes, content)

    return unique_name, str(file_path), content


async def has_completed_duplicate_file(session: AsyncSession, checksum: str) -> bool:
    existing = await session.execute(
        select(Import).where(Import.checksum == checksum, Import.status == "completed")
    )
    return existing.scalar_one_or_none() is not None


async def create_import_record(
    session: AsyncSession,
    account_id: str,
    filename: str,
    original_filename: str,
    file_type: str,
    checksum: str,
    import_type: str = "bank_statement",
) -> Import:
    record = Import(
        account_id=account_id,
        filename=filename,
        original_filename=original_filename,
        file_type=file_type,
        checksum=checksum,
        status="uploaded",
    )
    session.add(record)
    await session.commit()
    await session.refresh(record)
    return record


async def execute_statement_import(
    session: AsyncSession,
    file: UploadFile,
    account_id: str,
    import_type: str,
) -> dict:
    unique_name, file_path, _ = await save_uploaded_file(file)
    checksum = compute_checksum(file_path)

    if await has_completed_duplicate_file(session, checksum):
        os.remove(file_path)
        raise DuplicateImportError()

    file_type = (
        str(file.filename).split(".")[-1]
        if import_type == "bank_statement"
        else file_path.rsplit(".", 1)[-1]
    )
    import_record = await create_import_record(
        session, account_id, unique_name, file.filename or unique_name, file_type, checksum, import_type
    )

    result = await run_pipeline(session, file_path, account_id, import_record.id)
    await session.refresh(import_record)

    return {
        "import_id": import_record.id,
        "status": import_record.status,
        "summary": {
            "total_parsed": result.total_parsed,
            "saved": result.saved,
            "duplicates": result.duplicates,
            "errors": len(result.errors),
            "persist_errors": len(result.import_errors),
        },
    }


async def generate_credit_card_pdf_preview(file: UploadFile, password: str) -> dict:
    _, file_path_str, _ = await save_uploaded_file(file, allowed_extensions={"pdf"})
    file_path = Path(file_path_str)

    try:
        invoice = await anyio.to_thread.run_sync(
            lambda: process_pdf(str(file_path), password=password or None)
        )
    except Exception as exc:
        if file_path.exists():
            file_path.unlink()
        raise PdfExtractionError(f"Error processing PDF: {exc}") from exc

    preview = build_preview(invoice)

    return {
        "file_path": str(file_path),
        "preview": {
            "bank": preview.bank,
            "card_last_four": preview.card_last_four,
            "closing_date": preview.closing_date,
            "due_date": preview.due_date,
            "total_amount": preview.total_amount,
            "items_count": preview.items_count,
            "items_sum": preview.items_sum,
            "items": preview.items,
            "warnings": preview.warnings,
            "is_valid": preview.is_valid,
        },
    }


async def confirm_credit_card_pdf_import(
    session: AsyncSession,
    file_path: str,
    account_id: str,
    password: str,
) -> dict:
    resolved_path = _resolve_upload_path(file_path)
    if not resolved_path.exists():
        raise ResourceNotFoundError("File not found")

    try:
        invoice = await anyio.to_thread.run_sync(
            lambda: process_pdf(str(resolved_path), password=password or None)
        )
    except Exception as exc:
        raise PdfExtractionError(f"Error processing PDF: {exc}") from exc

    checksum = compute_checksum(str(resolved_path))
    if await has_completed_duplicate_file(session, checksum):
        raise DuplicateImportError()

    import_record = await create_import_record(
        session, account_id, resolved_path.name, "bill.pdf", "pdf", checksum, "credit_card"
    )

    saved, duplicates, errors = await confirm_import(
        session, invoice, account_id, import_id=import_record.id
    )

    return {
        "import_id": import_record.id,
        "status": "completed" if saved > 0 and not errors else "error",
        "summary": {
            "saved": saved,
            "duplicates": duplicates,
            "errors": errors,
        },
    }


async def execute_legacy_upload(
    session: AsyncSession,
    file: UploadFile,
    account_id: str,
) -> dict:
    unique_name, file_path, _ = await save_uploaded_file(file)
    ext = Path(unique_name).suffix.lstrip(".")
    checksum = compute_checksum(file_path)

    if await has_completed_duplicate_file(session, checksum):
        os.remove(file_path)
        raise DuplicateImportError()

    import_record = await create_import_record(
        session, account_id, unique_name, file.filename or unique_name, ext, checksum
    )

    await process_import(import_record.id, file_path, ext, account_id, session)

    return {"import_id": import_record.id, "status": "processing"}


async def fetch_paginated_imports(
    session: AsyncSession,
    page: int,
    per_page: int,
) -> dict:
    total = await session.scalar(select(func.count(Import.id)))
    result = await session.execute(
        select(Import)
        .order_by(Import.created_at.desc())
        .offset((page - 1) * per_page)
        .limit(per_page)
    )
    imports = result.scalars().all()

    import_ids = [imp.id for imp in imports]
    if import_ids:
        count_result = await session.execute(
            select(Transaction.import_id, func.count(Transaction.id).label("count"))
            .where(Transaction.import_id.in_(import_ids))
            .group_by(Transaction.import_id)
        )
        counts = {row[0]: row[1] for row in count_result}
    else:
        counts = {}

    data = [_serialize_import_record(imp, counts.get(imp.id, 0)) for imp in imports]

    return {"data": data, "total": total, "page": page, "per_page": per_page}


async def fetch_import_detail(session: AsyncSession, import_id: str) -> dict | None:
    import_record = await session.get(Import, import_id)
    if not import_record:
        return None

    txn_count = (
        await session.scalar(
            select(func.count(Transaction.id)).where(Transaction.import_id == import_id)
        )
        or 0
    )

    return _serialize_import_record(import_record, txn_count, include_error_log=True)