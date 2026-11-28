import sys
import csv
import io
from datetime import date
from decimal import Decimal, InvalidOperation
from openpyxl import load_workbook
from openpyxl.workbook import Workbook
from openpyxl.worksheet.worksheet import Worksheet
import pandas as pd
from dateutil import parser as date_parser
from datetime import datetime

import logging

from app.services.parsers.base import BaseParser, ParseResult, ParsedTransaction
from app.services.etl.stages.classifier import classify_transaction
from app.services.etl.state import ClassificationDataState

logger = logging.getLogger(__name__)

COLUMN_MAP = {
    "description": "description",
    "description": "description",
    "desc": "description",
    "history": "description",
    "history": "description",
    "entry": "description",
    "entry": "description",
    "name": "description",
    "observation": "description",
    "observation": "description",
    "amount": "amount",
    "amount (R$)": "amount",
    "amount": "amount",
    "total": "amount",
    "quantity": "amount",
    "balance": "amount",
    "amount paid": "amount",
    "date": "date",
    "entry date": "date",
    "entry date": "date",
    "entry date": "date",
    "entry date": "date",
    "transaction date": "date",
    "transaction date": "date",
    "due date": "date",
    "due date": "date",
    "accounting period": "date",
    "accounting period": "date",
    "type": "type",
    "debit/credit": "type",
    "debit/credit": "type",
}


class OpayParser(BaseParser):
    def get_instituition_name(self) -> str:
        return "Generic"

    def can_parse(self, file_path: str) -> bool:
        return True

    def parse(self, file_path: str, initial_balance: Decimal, state: ClassificationDataState) -> ParseResult:
        ext = file_path.lower().rsplit(".", 1)[-1]
        if ext == "csv":
            return self._parse_csv(file_path, initial_balance)
        elif ext in ("xlsx", "xls"):
            return self._parse_xlsx(file_path, initial_balance, state=state)
        return ParseResult(errors=[f"Format .{ext} not supported"])

    def _parse_csv(self, file_path: str, initial_balance: Decimal, state: ClassificationDataState) -> ParseResult:
        with open(file_path, newline="", encoding="utf-8-sig") as f:
            content = f.read()

        lines = content.splitlines()
        if not lines:
            return ParseResult(errors=["Empty file"])

        delimiter = self._detect_delimiter(lines)
        header_idx = self._find_header_line(lines, delimiter)
        if header_idx < 0:
            return ParseResult(errors=["Header not found"])

        reader = csv.DictReader(
            io.StringIO("\n".join(lines[header_idx:])), delimiter=delimiter
        )
        rows = [
            {k.strip().lower(): v.strip() if v else "" for k, v in row.items()}
            for row in reader
            if any(v.strip() for v in row.values())
        ]
        return self._convert(rows,initial_balance,state=state)

    def _parse_xlsx(self, file_path: str, initial_balance: Decimal, state: ClassificationDataState) -> ParseResult:
        target_headers =["Trans. Date",	"Value Date",	"Description",	"Debit(₦)", "Credit(₦)", "Balance After(₦)", "Channel", "Transaction Reference"]
        # Note Future me Or whoever, if ever opay changes how the transaction table headers are from expected headers, this here loop is going to break 
        # if that happens then confirm what the current headers are and update the function

        wb: Workbook = load_workbook(file_path, data_only=True)

        if len(wb.sheetnames) > 1:
            rows = _merge_sheets(wb,target_headers)
            return self._convert_xlsx(rows,initial_balance,state=state)
        
        ws :Worksheet = wb.active
        header_row = {}
        header_row_idx = 0
        header_columns = {}
        

        # Get headers and column index in a dict
        if ws.max_row == 1 and ws.max_column == 1 and ws["A1"].value is None:
            return ParseResult(errors=["Empty File"])
        
        invalid_row_count = 0
        count = 0

        for row_idx, row in enumerate(ws.iter_rows(values_only=True),start=1):
            
            found = {}
            for col_i,item,in enumerate(row):
                if(item is None):
                    continue
                name = str(item).strip()
                if name in target_headers:
                    found[col_i] = name 
            if (set(found.values())>= set(target_headers)):
                header_row = found
                header_row_idx = row_idx
                break

        
            
        if len(header_row) == 0:
            return ParseResult(errors=["Header not found"])
        rows = []
        # print(len(header_row),header_row_idx)
        if header_row:
            # count = 0
            for  row in ws.iter_rows(min_row=header_row_idx + 1, values_only=True):
                # count += 1
                valued_row ={}
                for col_idx, item in enumerate(row):
                    if col_idx in header_row:
                        valued_row[header_row.get(col_idx)] = item
                rows.append(valued_row)
                # if count == 10: break
        # print(rows)
        # self._convert_xlsx(rows,initial_balance)

        # return ParseResult(errors=["Header not found"])
        return self._convert_xlsx(rows,initial_balance,state=state)

    
    
        
    def _detect_delimiter(self, lines: list[str]) -> str:
        sc = sum(1 for line in lines[:6] if ";" in line)
        cc = sum(1 for line in lines[:6] if "," in line)
        return ";" if sc >= cc else ","
      
    def _find_header_line(self, lines: list[str], delimiter: str) -> int:
        keywords = [
            "date", "description", "description", "desc", "history",
            "history", "entry", "amount", "balance",
        ]
        for i, line in enumerate(lines):
            lower = line.lower()
            if delimiter not in lower:
                continue
            parts = [p.strip().lower() for p in lower.split(delimiter)]
            match_count = sum(1 for p in parts if any(kw in p for kw in keywords))
            if match_count >= 2:
                return i
        return -1

    def _map_columns(self, row: dict) -> dict:
        mapped = {}
        for k, v in row.items():
            target = COLUMN_MAP.get(k, k)
            if target == "description":
                if target in mapped:
                    mapped[target] += " - " + v
                else:
                    mapped[target] = v
            elif target not in mapped:
                mapped[target] = v
        return mapped

    def _parse_br_amount(self, raw: str) -> Decimal:
        raw = raw.strip().replace("R$", "").replace("r$", "").replace(" ", "")
        if "," in raw and "." in raw:
            if raw.rfind(",") > raw.rfind("."):
                raw = raw.replace(".", "").replace(",", ".")
            else:
                raw = raw.replace(",", "")
        elif "," in raw:
            raw = raw.replace(",", ".")
        if not raw:
            raise InvalidOperation("Empty value")
        return Decimal(raw)

    def _convert(self, rows: list[dict],initial_balance:Decimal) -> ParseResult:
        result = ParseResult()
        seen = set()
        
        balance = initial_balance

        for row in rows:
            mapped = self._map_columns(row)
            desc = str(mapped.get("description", "")).strip()
            if not desc:
                continue

            # raw_amount = str(mapped.get("amount") or mapped.get("Debit/Credit(₦)") or "0").strip()
            raw_amount = str( mapped.get("debit/credit(₦)","0")).strip()
            # print(raw_amount)
            try:
                amount = self._parse_br_amount(raw_amount)
                balance += amount
            except InvalidOperation:
                result.errors.append(f"Empty value: '{raw_amount}'")
                continue

            raw_date = str(mapped.get("trans. date", "")).strip()
            
            try:
                parsed_date = date_parser.parse(raw_date, dayfirst=True).date()
            except (ValueError, TypeError):
                result.errors.append(f"Invalid date: '{raw_date}'")
                continue

            fingerprint = f"{desc}|{amount}|{parsed_date}"
            if fingerprint in seen:
                continue
            seen.add(fingerprint)

            txn = ParsedTransaction(
                description=desc,
                amount=abs(amount),
                balance=balance,
                type="EXPENSE" if amount < 0 else "INCOME",
                transaction_date=parsed_date,
                original_description=desc,
            )
            txn.fingerprint = self.generate_fingerprint(txn)
            result.transactions.append(txn)
            result.processed_rows += 1

        result.total_rows = len(rows)
        return result


    def _convert_xlsx(self, rows: list[dict], initial_balance: Decimal, state: ClassificationDataState) -> ParseResult:
        result = ParseResult()
        seen: set[str] = set()

        for i, row in enumerate(rows, start=1):
            raw_desc = row.get("Description")
            if not raw_desc or not str(raw_desc).strip():
                continue
            desc = str(raw_desc).strip()

            amt_type = None
            raw_amount = "0"
            if row.get("Debit(₦)") not in (None, "--", ""):
                raw_amount = str(row.get("Debit(₦)")).strip()
                amt_type = "EXPENSE"
            elif row.get("Credit(₦)") not in (None, "--", ""):
                raw_amount = str(row.get("Credit(₦)")).strip()
                amt_type = "INCOME"
            else:
                logger.warning("OPay XLSX row %d missing Debit/Credit amount: %s", i, desc)
                result.errors.append(f"Row {i}: Missing Debit/Credit amount")
                continue

            raw_bal = str(row.get("Balance After(₦)", "")).strip()

            try:
                amount = self._parse_br_amount(raw_amount)
            except InvalidOperation:
                logger.warning("OPay XLSX row %d invalid amount '%s': %s", i, raw_amount, desc)
                result.errors.append(f"Row {i}: Invalid amount '{raw_amount}'")
                continue

            try:
                balance = self._parse_br_amount(raw_bal)
            except InvalidOperation:
                logger.warning("OPay XLSX row %d invalid balance '%s': %s", i, raw_bal, desc)
                result.errors.append(f"Row {i}: Invalid balance '{raw_bal}'")
                continue

            raw_date = str(row.get("Trans. Date", "")).strip()
            try:
                parsed_date = datetime.strptime(raw_date, "%d %b %Y %H:%M:%S")
            except (ValueError, TypeError):
                logger.warning("OPay XLSX row %d invalid date '%s': %s", i, raw_date, desc)
                result.errors.append(f"Row {i}: Invalid date '{raw_date}'")
                continue

            raw_ref = str(row.get("Transaction Reference") or "").strip()
            external_id = raw_ref if raw_ref and raw_ref != "--" else None

            txn = ParsedTransaction(
                description=desc,
                amount=abs(amount),
                balance=balance,
                type=amt_type,
                transaction_date=parsed_date,
                original_description=desc,
                external_id=external_id,
            )

            # Classify after building txn so category, subcategory, counterparty & SAVINGS type persist
            class_res = classify_transaction(description=desc, txn=txn, state=state)
            txn = class_res.txn

            txn.fingerprint = self.generate_fingerprint(txn)
            if txn.fingerprint in seen:
                continue
            seen.add(txn.fingerprint)

            result.transactions.append(txn)
            result.processed_rows += 1

        result.total_rows = len(rows)
        logger.info(
            "OPay XLSX parsed (total_rows=%d, processed_rows=%d, errors=%d)",
            result.total_rows,
            result.processed_rows,
            len(result.errors),
        )
        return result


def _merge_sheets(wb: Workbook, target_headers: list[str]) -> list[dict]:
    worksheets = []

    for ws in wb.worksheets:
        header_row, header_row_idx, _ = _get_header_row(ws, target_headers)
        if not header_row:
            continue

        sheet_meta = {"name": ws.title, "table_idx": header_row_idx, "header_row": header_row}
        if "savings" in ws.title.casefold():
            worksheets.insert(0, sheet_meta)
        else:
            worksheets.append(sheet_meta)

    seen_refs: set[str] = set()
    rows: list[dict] = []

    for sheet in worksheets:
        header_row = sheet["header_row"]
        for row in wb[sheet["name"]].iter_rows(min_row=sheet["table_idx"] + 1, values_only=True):
            if not any(cell is not None for cell in row):
                continue

            value_row = {}
            is_duplicate_ref = False
            for col_idx, item in enumerate(row):
                if col_idx in header_row:
                    col_name = header_row[col_idx]
                    if col_name == "Transaction Reference" and item not in (None, "", "--"):
                        ref_key = str(item).strip()
                        if ref_key in seen_refs:
                            is_duplicate_ref = True
                            break
                        seen_refs.add(ref_key)
                    value_row[col_name] = item

            if not is_duplicate_ref and value_row:
                rows.append(value_row)

    return rows
    

def _get_header_row(ws, target_headers):
    for row_idx, row in enumerate(ws.iter_rows(values_only=True), start=1):
        found = {}  # col_idx -> header name
        for col_i, item in enumerate(row):
            if item is None:
                continue
            name = str(item).strip()
            if name in target_headers:
                found[col_i] = name

        if set(found.values()) >= set(target_headers):
            # invert to name -> col_idx for easy lookups
            name_to_idx = {name: idx for idx, name in found.items()}
            trans_date_col_idx = name_to_idx["Trans. Date"]
            return found, row_idx, trans_date_col_idx

    return None, None, None

