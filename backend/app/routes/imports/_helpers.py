import os
import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models import Account, Import, Transaction
from app.services.etl.pipeline import compute_checksum, process_import, run_pipeline
from app.services.pdf_import.pdf_pipeline import build_preview, confirm_import, process_pdf

ALLOWED_EXTENSIONS = {"csv", "xlsx", "xls", "pdf"}


async def fetch_active_account(session: AsyncSession, account_id: str) -> Account | None:
    account = await session.get(Account, account_id)
    if not account or not account.is_active:
        return None
    return account


async def save_uploaded_file(file: UploadFile) -> tuple[str, str, bytes]:
    ext = Path(file.filename).suffix.lower().lstrip(".")
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Format '{ext}' not supported. Use CSV, XLSX, XLS or PDF.",
        )

    upload_dir = Path(settings.UPLOAD_DIR)
    upload_dir.mkdir(parents=True, exist_ok=True)
    unique_name = f"{uuid.uuid4()}.{ext}"
    file_path = upload_dir / unique_name

    content = await file.read()
    if len(content) > settings.MAX_UPLOAD_SIZE:
        raise HTTPException(status_code=400, detail="File too large. Maximum 50MB")

    with open(file_path, "wb") as f:
        f.write(content)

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
        raise HTTPException(status_code=409, detail="This file has already been imported")

    file_type = (
        str(file.filename).split(".")[-1]
        if import_type == "bank_statement"
        else file_path.rsplit(".", 1)[-1]
    )
    import_record = await create_import_record(
        session, account_id, unique_name, file.filename, file_type, checksum, import_type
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
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted")

    upload_dir = Path(settings.UPLOAD_DIR)
    upload_dir.mkdir(parents=True, exist_ok=True)
    unique_name = f"{uuid.uuid4()}.pdf"
    file_path = upload_dir / unique_name

    content = await file.read()
    if len(content) > settings.MAX_UPLOAD_SIZE:
        raise HTTPException(status_code=400, detail="File too large. Maximum 50MB")

    with open(file_path, "wb") as f:
        f.write(content)

    try:
        invoice = process_pdf(str(file_path), password=password or None)
    except Exception as exc:
        if file_path.exists():
            file_path.unlink()
        raise HTTPException(status_code=422, detail=f"Error processing PDF: {str(exc)}") from exc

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
    if not Path(file_path).exists():
        raise HTTPException(status_code=404, detail="File not found")

    try:
        invoice = process_pdf(file_path, password=password or None)
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Error processing PDF: {str(exc)}") from exc

    checksum = compute_checksum(file_path)
    if await has_completed_duplicate_file(session, checksum):
        raise HTTPException(status_code=409, detail="This file has already been imported")

    import_record = await create_import_record(
        session, account_id, Path(file_path).name, "bill.pdf", "pdf", checksum, "credit_card"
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
    ext = Path(file.filename).suffix.lower().lstrip(".")
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Format not supported. Use CSV, XLSX or XLS")

    upload_dir = Path(settings.UPLOAD_DIR)
    upload_dir.mkdir(parents=True, exist_ok=True)
    unique_name = f"{uuid.uuid4()}.{ext}"
    file_path = upload_dir / unique_name

    content = await file.read()
    if len(content) > settings.MAX_UPLOAD_SIZE:
        raise HTTPException(status_code=400, detail="File too large. Maximum 50MB")

    with open(file_path, "wb") as f:
        f.write(content)

    checksum = compute_checksum(str(file_path))

    existing = await session.execute(
        select(Import).where(Import.checksum == checksum, Import.status == "completed")
    )
    if existing.scalar_one_or_none():
        os.remove(file_path)
        raise HTTPException(status_code=409, detail="This file has already been imported")

    import_record = Import(
        account_id=account_id,
        filename=unique_name,
        original_filename=file.filename,
        file_type=ext,
        checksum=checksum,
        status="uploaded",
    )
    session.add(import_record)
    await session.commit()
    await session.refresh(import_record)

    await process_import(import_record.id, str(file_path), ext, account_id, session)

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

    data = [
        {
            "id": imp.id,
            "account_id": imp.account_id,
            "filename": imp.original_filename,
            "file_type": imp.file_type,
            "status": imp.status,
            "total_rows": imp.total_rows,
            "processed_rows": imp.processed_rows,
            "error_rows": imp.error_rows,
            "summary": imp.summary,
            "created_at": imp.created_at,
            "completed_at": imp.completed_at,
            "transaction_count": counts.get(imp.id, 0),
        }
        for imp in imports
    ]

    return {"data": data, "total": total, "page": page, "per_page": per_page}


async def fetch_import_detail(session: AsyncSession, import_id: str) -> dict | None:
    import_record = await session.get(Import, import_id)
    if not import_record:
        return None

    txn_result = await session.execute(
        select(Transaction).where(Transaction.import_id == import_id)
    )
    transactions = txn_result.scalars().all()

    return {
        "id": import_record.id,
        "account_id": import_record.account_id,
        "filename": import_record.original_filename,
        "file_type": import_record.file_type,
        "status": import_record.status,
        "total_rows": import_record.total_rows,
        "processed_rows": import_record.processed_rows,
        "error_rows": import_record.error_rows,
        "error_log": import_record.error_log,
        "summary": import_record.summary,
        "created_at": import_record.created_at,
        "completed_at": import_record.completed_at,
        "transaction_count": len(transactions),
    }