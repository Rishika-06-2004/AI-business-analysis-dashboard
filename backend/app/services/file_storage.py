import json
import os
import re
import time
import uuid
import zipfile
from pathlib import Path, PurePosixPath
from typing import BinaryIO


DEFAULT_MAX_UPLOAD_SIZE_BYTES = 25 * 1024 * 1024
CHUNK_SIZE_BYTES = 1024 * 1024
ALLOWED_EXTENSIONS = {".pdf", ".csv", ".xlsx", ".xls"}
DEFAULT_UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"


class UploadError(Exception):
    pass


class UnsupportedFileTypeError(UploadError):
    pass


class InvalidFileContentError(UploadError):
    pass


class FileTooLargeError(UploadError):
    pass


class UploadConfigurationError(UploadError):
    pass


def get_upload_dir() -> Path:
    configured_dir = os.getenv("UPLOAD_DIR")
    if configured_dir:
        return Path(configured_dir).expanduser().resolve()
    return DEFAULT_UPLOAD_DIR


def get_max_upload_size_bytes() -> int:
    configured_size = os.getenv("MAX_UPLOAD_SIZE_BYTES")
    if not configured_size:
        return DEFAULT_MAX_UPLOAD_SIZE_BYTES

    try:
        max_size = int(configured_size)
    except ValueError as error:
        raise UploadConfigurationError from error

    if max_size <= 0:
        raise UploadConfigurationError

    return max_size


def _safe_filename(filename: str) -> str:
    filename = filename.replace("\\", "/")
    basename = PurePosixPath(filename).name
    return "".join(character for character in basename if character.isprintable()).strip()


def _validate_file_content(path: Path, extension: str) -> None:
    with path.open("rb") as uploaded_file:
        header = uploaded_file.read(8)

    if extension == ".pdf":
        if not header.startswith(b"%PDF-"):
            raise InvalidFileContentError
        return

    if extension == ".xlsx":
        try:
            with zipfile.ZipFile(path) as archive:
                entries = set(archive.namelist())
        except (OSError, zipfile.BadZipFile):
            raise InvalidFileContentError from None

        if "[Content_Types].xml" not in entries or "xl/workbook.xml" not in entries:
            raise InvalidFileContentError
        return

    if extension == ".xls":
        if header != bytes.fromhex("D0CF11E0A1B11AE1"):
            raise InvalidFileContentError
        return

    if extension == ".csv":
        if b"\x00" in header and not header.startswith((b"\xff\xfe", b"\xfe\xff")):
            raise InvalidFileContentError
        if not re.search(rb"[A-Za-z0-9]", header):
            raise InvalidFileContentError


def store_uploaded_file(
    file_stream: BinaryIO,
    original_filename: str,
    uploaded_by: str | None = None,
) -> dict:
    filename = _safe_filename(original_filename)
    extension = Path(filename).suffix.lower()
    if not filename or extension not in ALLOWED_EXTENSIONS:
        raise UnsupportedFileTypeError

    upload_dir = get_upload_dir()
    upload_dir.mkdir(parents=True, exist_ok=True)

    file_id = uuid.uuid4()
    file_id_text = str(file_id)
    storage_key = f"{file_id_text}{extension}"
    temporary_path = upload_dir / f".{file_id_text}.upload"
    stored_path = upload_dir / storage_key
    temporary_manifest_path = upload_dir / f".{file_id_text}.json"
    manifest_path = upload_dir / f"{file_id_text}.json"
    size_bytes = 0

    try:
        file_stream.seek(0)
        with temporary_path.open("xb") as destination:
            while True:
                chunk = file_stream.read(CHUNK_SIZE_BYTES)
                if not chunk:
                    break

                size_bytes += len(chunk)
                if size_bytes > get_max_upload_size_bytes():
                    raise FileTooLargeError

                destination.write(chunk)

        if size_bytes == 0:
            raise InvalidFileContentError

        _validate_file_content(temporary_path, extension)

        metadata = {
            "file_id": file_id_text,
            "filename": filename,
            "file_type": extension.lstrip("."),
            "status": "uploaded",
            "size_bytes": size_bytes,
            "storage_key": storage_key,
        }

        if uploaded_by:
            metadata["uploaded_by"] = str(uploaded_by)

        with temporary_manifest_path.open("x", encoding="utf-8") as manifest_file:
            json.dump(metadata, manifest_file)

        os.replace(temporary_path, stored_path)
        os.replace(temporary_manifest_path, manifest_path)
        return metadata
    except Exception:
        temporary_path.unlink(missing_ok=True)
        temporary_manifest_path.unlink(missing_ok=True)
        stored_path.unlink(missing_ok=True)
        manifest_path.unlink(missing_ok=True)
        raise


DEFAULT_RETENTION_DAYS = 30


def get_retention_days() -> int:
    configured = os.getenv("UPLOAD_RETENTION_DAYS")
    if not configured:
        return DEFAULT_RETENTION_DAYS

    try:
        return max(int(configured), 0)
    except ValueError:
        return DEFAULT_RETENTION_DAYS


def cleanup_expired_uploads(retention_days: int | None = None) -> int:
    """Delete stored uploads older than the retention window.

    Returns the number of files removed. Set UPLOAD_RETENTION_DAYS=0 to
    disable automatic cleanup.
    """

    days = get_retention_days() if retention_days is None else retention_days
    if days <= 0:
        return 0

    upload_dir = get_upload_dir()
    if not upload_dir.is_dir():
        return 0

    cutoff = time.time() - days * 24 * 60 * 60
    removed = 0

    for path in upload_dir.iterdir():
        try:
            if not path.is_file() or path.stat().st_mtime >= cutoff:
                continue
            path.unlink()
            removed += 1
        except OSError:
            continue

    return removed


def get_uploaded_file(file_id: uuid.UUID) -> dict | None:
    upload_dir = get_upload_dir()
    manifest_path = upload_dir / f"{file_id}.json"

    try:
        with manifest_path.open("r", encoding="utf-8") as manifest_file:
            metadata = json.load(manifest_file)
    except FileNotFoundError:
        return None
    except (OSError, json.JSONDecodeError):
        return None

    storage_key = metadata.get("storage_key")
    if not isinstance(storage_key, str) or Path(storage_key).name != storage_key:
        return None
    if not storage_key.startswith(f"{file_id}."):
        return None

    file_path = upload_dir / storage_key
    if not file_path.is_file():
        return None

    return {**metadata, "path": file_path}