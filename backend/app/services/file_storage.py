
import io
import os
import re
import uuid
import zipfile
from pathlib import Path, PurePosixPath
from typing import BinaryIO

from supabase import create_client

from app.connection import get_connection


DEFAULT_MAX_UPLOAD_SIZE_BYTES = 49 * 1024 * 1024
CHUNK_SIZE_BYTES = 1024 * 1024
ALLOWED_EXTENSIONS = {".pdf", ".csv", ".xlsx", ".xls", ".txt", ".md"}
DEFAULT_RETENTION_DAYS = 30
MIME_TYPES = {
    ".pdf": "application/pdf",
    ".csv": "text/csv",
    ".xlsx": (
        "application/vnd.openxmlformats-officedocument."
        "spreadsheetml.sheet"
    ),
    ".xls": "application/vnd.ms-excel",
    ".txt": "text/plain",
    ".md": "text/markdown",
}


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


class StorageServiceError(UploadError):
    pass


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


def get_retention_days() -> int:
    configured = os.getenv("UPLOAD_RETENTION_DAYS")

    if not configured:
        return DEFAULT_RETENTION_DAYS

    try:
        return max(int(configured), 0)
    except ValueError:
        return DEFAULT_RETENTION_DAYS


def _safe_filename(filename: str) -> str:
    filename = filename.replace("\\", "/")
    basename = PurePosixPath(filename).name

    return "".join(
        character for character in basename
        if character.isprintable()
    ).strip()


def _get_supabase():
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

    if not url or not key:
        raise UploadConfigurationError(
            "Supabase Storage environment variables are missing."
        )

    return create_client(url, key)


def _get_bucket() -> str:
    bucket = os.getenv("SUPABASE_STORAGE_BUCKET")

    if not bucket:
        raise UploadConfigurationError(
            "SUPABASE_STORAGE_BUCKET is not configured."
        )

    return bucket


def _validate_file_content(data: bytes, extension: str) -> None:
    header = data[:8]

    if extension == ".pdf":
        if not header.startswith(b"%PDF-"):
            raise InvalidFileContentError
        return

    if extension == ".xlsx":
        try:
            with zipfile.ZipFile(io.BytesIO(data)) as archive:
                entries = set(archive.namelist())
        except (OSError, zipfile.BadZipFile):
            raise InvalidFileContentError from None

        if (
            "[Content_Types].xml" not in entries
            or "xl/workbook.xml" not in entries
        ):
            raise InvalidFileContentError

        return

    if extension == ".xls":
        if header != bytes.fromhex("D0CF11E0A1B11AE1"):
            raise InvalidFileContentError
        return

    if extension in (".csv", ".txt", ".md"):
        if (
            b"\x00" in header
            and not header.startswith((b"\xff\xfe", b"\xfe\xff"))
        ):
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

    max_size = get_max_upload_size_bytes()
    file_bytes = bytearray()
    size_bytes = 0

    file_stream.seek(0)

    while True:
        chunk = file_stream.read(CHUNK_SIZE_BYTES)

        if not chunk:
            break

        size_bytes += len(chunk)

        if size_bytes > max_size:
            raise FileTooLargeError

        file_bytes.extend(chunk)

    if size_bytes == 0:
        raise InvalidFileContentError

    data = bytes(file_bytes)
    _validate_file_content(data, extension)

    file_id = uuid.uuid4()
    file_id_text = str(file_id)
    storage_key = f"{file_id_text}{extension}"

    mime_type = MIME_TYPES[extension]

    try:
        client = _get_supabase()

        client.storage.from_(_get_bucket()).upload(
            storage_key,
            data,
            file_options={
                "content-type": mime_type,
                "upsert": "false",
            },
        )

    except UploadConfigurationError:
        raise
    except Exception as error:
        raise StorageServiceError(
            "Unable to upload file to Supabase Storage."
        ) from error

    metadata = {
        "file_id": file_id_text,
        "filename": filename,
        "file_type": extension.lstrip("."),
        "status": "uploaded",
        "size_bytes": size_bytes,
        "storage_key": storage_key,
        "mime_type": mime_type,
    }

    if uploaded_by:
        metadata["uploaded_by"] = str(uploaded_by)

    return metadata


def prepare_direct_upload(original_filename: str) -> dict:
    """Create a signed Supabase upload URL for a browser-side upload.

    Uploading straight to Supabase Storage keeps large files away from
    serverless request-body limits (Vercel caps requests at ~4.5 MB).
    """

    filename = _safe_filename(original_filename)
    extension = Path(filename).suffix.lower()

    if not filename or extension not in ALLOWED_EXTENSIONS:
        raise UnsupportedFileTypeError

    file_id_text = str(uuid.uuid4())
    storage_key = f"{file_id_text}{extension}"

    try:
        client = _get_supabase()
        signed = client.storage.from_(_get_bucket()).create_signed_upload_url(
            storage_key
        )
    except UploadConfigurationError:
        raise
    except Exception as error:
        raise StorageServiceError(
            "Unable to prepare the file upload."
        ) from error

    return {
        "file_id": file_id_text,
        "filename": filename,
        "file_type": extension.lstrip("."),
        "mime_type": MIME_TYPES[extension],
        "storage_key": storage_key,
        "upload_url": signed["signed_url"],
    }


def finalize_direct_upload(
    file_id: str | uuid.UUID,
    original_filename: str,
    uploaded_by: str | None = None,
) -> dict:
    """Validate a browser-uploaded object and return its file metadata."""

    filename = _safe_filename(original_filename)
    extension = Path(filename).suffix.lower()

    if not filename or extension not in ALLOWED_EXTENSIONS:
        raise UnsupportedFileTypeError

    try:
        parsed_file_id = uuid.UUID(str(file_id))
    except (AttributeError, TypeError, ValueError):
        raise InvalidFileContentError from None

    storage_key = f"{parsed_file_id}{extension}"

    try:
        client = _get_supabase()
        bucket = client.storage.from_(_get_bucket())

        if not bucket.exists(storage_key):
            raise InvalidFileContentError

        object_info = bucket.info(storage_key)
        size_bytes = int(object_info.get("size") or 0)

    except UploadConfigurationError:
        raise
    except UploadError:
        raise
    except Exception as error:
        raise StorageServiceError(
            "Unable to verify the uploaded file."
        ) from error

    if size_bytes <= 0:
        raise InvalidFileContentError

    if size_bytes > get_max_upload_size_bytes():
        try:
            bucket.remove([storage_key])
        except Exception:
            # The caller still gets a size error; cleanup is best effort.
            pass
        raise FileTooLargeError

    metadata = {
        "file_id": str(parsed_file_id),
        "filename": filename,
        "file_type": extension.lstrip("."),
        "status": "uploaded",
        "size_bytes": size_bytes,
        "storage_key": storage_key,
        "mime_type": MIME_TYPES[extension],
    }

    if uploaded_by:
        metadata["uploaded_by"] = str(uploaded_by)

    return metadata


def delete_storage_object(storage_key: str) -> None:
    try:
        client = _get_supabase()
        client.storage.from_(_get_bucket()).remove([storage_key])
    except Exception:
        # The caller should log cleanup failures.
        raise StorageServiceError(
            "Unable to remove the uploaded Storage object."
        )


def get_uploaded_file(file_id: uuid.UUID) -> dict | None:
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT
                        id,
                        original_filename,
                        storage_key,
                        file_type,
                        file_size_bytes,
                        mime_type,
                        status,
                        uploaded_by,
                        organization_id
                    FROM data_files
                    WHERE id = %s
                      AND status <> 'deleted'
                    """,
                    (str(file_id),),
                )

                row = cur.fetchone()

        if row is None:
            return None

        return {
            "file_id": str(row[0]),
            "filename": row[1],
            "storage_key": row[2],
            "file_type": row[3],
            "size_bytes": row[4],
            "mime_type": row[5],
            "status": row[6],
            "uploaded_by": str(row[7]) if row[7] else None,
            "organization_id": str(row[8]) if row[8] else None,
        }

    except Exception as error:
        raise StorageServiceError(
            "Unable to retrieve uploaded file metadata."
        ) from error


def download_uploaded_file(storage_key: str) -> bytes:
    if (
        not isinstance(storage_key, str)
        or not storage_key
        or PurePosixPath(storage_key).name != storage_key
    ):
        raise StorageServiceError("Invalid storage key.")

    try:
        client = _get_supabase()

        result = client.storage.from_(_get_bucket()).download(
            storage_key
        )

        if not result:
            raise StorageServiceError("Stored file is empty.")

        return bytes(result)

    except UploadConfigurationError:
        raise
    except StorageServiceError:
        raise
    except Exception as error:
        raise StorageServiceError(
            "Unable to download file from Supabase Storage."
        ) from error


def cleanup_expired_uploads(
    retention_days: int | None = None,
) -> int:
    days = (
        get_retention_days()
        if retention_days is None
        else retention_days
    )

    if days <= 0:
        return 0

    removed = 0

    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, storage_key
                FROM data_files
                WHERE uploaded_at < NOW() - (%s * INTERVAL '1 day')
                  AND status <> 'deleted'
                """,
                (days,),
            )

            expired_files = cur.fetchall()

            for file_id, storage_key in expired_files:
                try:
                    delete_storage_object(storage_key)

                    cur.execute(
                        """
                        UPDATE data_files
                        SET status = 'deleted'
                        WHERE id = %s
                        """,
                        (file_id,),
                    )

                    removed += 1

                except Exception:
                    # Leave the record active if its object could not be removed.
                    continue

    return removed
