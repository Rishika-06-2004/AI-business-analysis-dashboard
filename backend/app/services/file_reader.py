
import csv
import io
import uuid
from datetime import date, datetime, time
from decimal import Decimal
from pathlib import Path
from typing import Any, Iterable

import openpyxl
import pypdf
import xlrd

from app.services.file_storage import (
    download_uploaded_file,
    get_uploaded_file,
)


class InvalidFileIdError(ValueError):
    pass


class UploadedFileNotFoundError(FileNotFoundError):
    pass


class UnreadableUploadedFileError(Exception):
    pass


def _json_value(value: Any) -> Any:
    if isinstance(value, (datetime, date, time)):
        return value.isoformat()

    if isinstance(value, Decimal):
        return str(value)

    if value is None or isinstance(value, (str, int, float, bool)):
        return value

    return str(value)


def _column_names(headers: Iterable[Any]) -> list[str]:
    columns = []
    used_names = set()

    for index, header in enumerate(headers, start=1):
        base_name = str(header).strip() if header is not None else ""
        base_name = base_name or f"Column_{index}"

        name = base_name
        suffix = 2

        while name in used_names:
            name = f"{base_name}_{suffix}"
            suffix += 1

        columns.append(name)
        used_names.add(name)

    return columns


def _append_generated_column(columns: list[str]) -> None:
    index = len(columns) + 1
    name = f"Column_{index}"

    while name in columns:
        index += 1
        name = f"Column_{index}"

    columns.append(name)


def _sheet_content(
    sheet_name: str,
    rows: Iterable[Iterable[Any]],
) -> dict:
    row_iterator = iter(rows)

    try:
        columns = _column_names(next(row_iterator))
    except StopIteration:
        return {
            "sheet_name": sheet_name,
            "columns": [],
            "rows": [],
        }

    data_rows = []

    for row in row_iterator:
        values = list(row)

        if not any(value not in (None, "") for value in values):
            continue

        while len(columns) < len(values):
            _append_generated_column(columns)

        data_rows.append({
            column: (
                _json_value(values[index])
                if index < len(values)
                else None
            )
            for index, column in enumerate(columns)
        })

    for row in data_rows:
        for column in columns:
            row.setdefault(column, None)

    return {
        "sheet_name": sheet_name,
        "columns": columns,
        "rows": data_rows,
    }


def _read_pdf(data: bytes) -> dict:
    reader = pypdf.PdfReader(
        io.BytesIO(data),
        strict=False,
    )

    if reader.is_encrypted:
        raise UnreadableUploadedFileError(
            "Encrypted PDFs are not supported."
        )

    return {
        "pages": [
            {
                "page_number": page_number,
                "text": page.extract_text() or "",
            }
            for page_number, page in enumerate(
                reader.pages,
                start=1,
            )
        ]
    }


def _read_csv(data: bytes, filename: str) -> dict:
    encoding = (
        "utf-16"
        if data.startswith((b"\xff\xfe", b"\xfe\xff"))
        else "utf-8-sig"
    )

    try:
        text = data.decode(encoding)
    except UnicodeDecodeError:
        text = data.decode("cp1252")

    try:
        dialect = csv.Sniffer().sniff(
            text[:4096],
            delimiters=",;\t|",
        )

        rows = list(
            csv.reader(
                io.StringIO(text),
                dialect,
            )
        )

    except csv.Error:
        rows = list(csv.reader(io.StringIO(text)))

    sheet_name = Path(filename).stem or "CSV"

    return {
        "sheets": [
            _sheet_content(sheet_name, rows)
        ]
    }


def _decode_text(data: bytes) -> str:
    if data.startswith((b"\xff\xfe", b"\xfe\xff")):
        return data.decode("utf-16")

    try:
        return data.decode("utf-8-sig")
    except UnicodeDecodeError:
        return data.decode("cp1252", errors="replace")


def _read_text(data: bytes) -> dict:
    return {"text": _decode_text(data)}


def _read_xlsx(data: bytes) -> dict:
    workbook = openpyxl.load_workbook(
        io.BytesIO(data),
        read_only=True,
        data_only=True,
    )

    try:
        sheets = [
            _sheet_content(
                worksheet.title,
                worksheet.iter_rows(values_only=True),
            )
            for worksheet in workbook.worksheets
        ]
    finally:
        workbook.close()

    return {"sheets": sheets}


def _xls_cell_value(
    cell: xlrd.sheet.Cell,
    datemode: int,
) -> Any:
    if cell.ctype == xlrd.XL_CELL_DATE:
        try:
            return xlrd.xldate.xldate_as_datetime(
                cell.value,
                datemode,
            )
        except (
            OverflowError,
            ValueError,
            xlrd.XLDateError,
        ):
            return cell.value

    return cell.value


def _read_xls(data: bytes) -> dict:
    workbook = xlrd.open_workbook(
        file_contents=data,
        on_demand=True,
    )

    try:
        sheets = []

        for worksheet in workbook.sheets():
            rows = (
                [
                    _xls_cell_value(
                        worksheet.cell(row_index, column_index),
                        workbook.datemode,
                    )
                    for column_index in range(worksheet.ncols)
                ]
                for row_index in range(worksheet.nrows)
            )

            sheets.append(
                _sheet_content(worksheet.name, rows)
            )

    finally:
        workbook.release_resources()

    return {"sheets": sheets}


def read_uploaded_file(file_id: str | uuid.UUID) -> dict:
    try:
        parsed_file_id = (
            file_id
            if isinstance(file_id, uuid.UUID)
            else uuid.UUID(str(file_id))
        )
    except (AttributeError, TypeError, ValueError) as error:
        raise InvalidFileIdError(
            "file_id must be a valid UUID."
        ) from error

    try:
        stored_file = get_uploaded_file(parsed_file_id)
    except Exception as error:
        raise UnreadableUploadedFileError(
            "Unable to retrieve file metadata."
        ) from error

    if stored_file is None:
        raise UploadedFileNotFoundError(
            "No uploaded file was found for this file_id."
        )

    filename = stored_file["filename"]
    file_type = stored_file["file_type"]
    storage_key = stored_file["storage_key"]

    extension = Path(filename).suffix.lower()

    if extension.lstrip(".") != file_type:
        raise UnreadableUploadedFileError(
            "Stored file metadata does not match its file type."
        )

    readers = {
        ".pdf": _read_pdf,
        ".csv": lambda data: _read_csv(data, filename),
        ".xlsx": _read_xlsx,
        ".xls": _read_xls,
        ".txt": _read_text,
        ".md": _read_text,
    }

    reader = readers.get(extension)

    if reader is None:
        raise UnreadableUploadedFileError(
            "Stored file type is not supported."
        )

    try:
        file_bytes = download_uploaded_file(storage_key)
        content = reader(file_bytes)

    except UnreadableUploadedFileError:
        raise

    except Exception as error:
        raise UnreadableUploadedFileError(
            "The uploaded file could not be read."
        ) from error

    return {
        "file_id": str(parsed_file_id),
        "filename": filename,
        "file_type": file_type,
        "content": content,
    }
