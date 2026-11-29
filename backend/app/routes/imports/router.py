from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies.database import get_database_session
from app.routes.imports._helpers import (
    confirm_credit_card_pdf_import,
    execute_legacy_upload,
    execute_statement_import,
    fetch_active_account,
    fetch_import_detail,
    fetch_paginated_imports,
    generate_credit_card_pdf_preview,
)

imports_router = APIRouter(prefix="/api/v1/imports", tags=["imports"])


@imports_router.post("/bank-statement", status_code=status.HTTP_202_ACCEPTED)
async def import_bank_statement(
    file: UploadFile = File(...),
    account_id: str = Form(...),
    session: AsyncSession = Depends(get_database_session),
):
    account = await fetch_active_account(session, account_id)
    if account is None:
        raise HTTPException(status_code=404, detail="Account not found")

    return await execute_statement_import(session, file, account_id, "bank_statement")


@imports_router.post("/credit-card", status_code=status.HTTP_202_ACCEPTED)
async def import_credit_card(
    file: UploadFile = File(...),
    account_id: str = Form(...),
    session: AsyncSession = Depends(get_database_session),
):
    account = await fetch_active_account(session, account_id)
    if account is None:
        raise HTTPException(status_code=404, detail="Account not found")

    if account.type != "CREDIT_CARD":
        raise HTTPException(status_code=400, detail="Account must be of type CREDIT_CARD")

    return await execute_statement_import(session, file, account_id, "credit_card")


@imports_router.post("/credit-card/pdf/preview", status_code=status.HTTP_200_OK)
async def preview_credit_card_pdf(
    file: UploadFile = File(...),
    password: str = Form(""),
    session: AsyncSession = Depends(get_database_session),
):
    return await generate_credit_card_pdf_preview(file, password)


@imports_router.post("/credit-card/pdf/confirm", status_code=status.HTTP_200_OK)
async def confirm_credit_card_pdf(
    file_path: str = Form(...),
    account_id: str = Form(...),
    password: str = Form(""),
    session: AsyncSession = Depends(get_database_session),
):
    account = await fetch_active_account(session, account_id)
    if account is None:
        raise HTTPException(status_code=404, detail="Account not found")

    if account.type != "CREDIT_CARD":
        raise HTTPException(status_code=400, detail="Account must be of type CREDIT_CARD")

    return await confirm_credit_card_pdf_import(session, file_path, account_id, password)


@imports_router.post("/upload", status_code=status.HTTP_202_ACCEPTED)
async def upload_file(
    file: UploadFile = File(...),
    account_id: str = Form(...),
    session: AsyncSession = Depends(get_database_session),
):
    account = await fetch_active_account(session, account_id)
    if account is None:
        raise HTTPException(status_code=404, detail="Account not found")

    return await execute_legacy_upload(session, file, account_id)


@imports_router.get("")
async def get_imports(
    session: AsyncSession = Depends(get_database_session),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
):
    return await fetch_paginated_imports(session, page, per_page)


@imports_router.get("/{import_id}")
async def get_import(import_id: str, session: AsyncSession = Depends(get_database_session)):
    detail = await fetch_import_detail(session, import_id)
    if detail is None:
        raise HTTPException(status_code=404, detail="Import not found")
    return detail