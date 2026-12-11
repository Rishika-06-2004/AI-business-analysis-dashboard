
import logging

from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status

from app.connection import get_connection
from app.dependencies import get_optional_user_id
from app.schemas.upload import UploadResponse
from app.services.file_storage import (
    FileTooLargeError,
    InvalidFileContentError,
    UploadConfigurationError,
    UnsupportedFileTypeError,
    store_uploaded_file,
)
from app.utils.tokens import FILE_TOKEN, create_token

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/upload", response_model=UploadResponse, status_code=status.HTTP_201_CREATED)
def upload_file(
    file: UploadFile = File(...),
    organization_id: UUID | None = Form(None),
    user_id: str | None = Depends(get_optional_user_id),
):
    try:
        metadata = store_uploaded_file(
            file.file,
            file.filename or "",
            uploaded_by=user_id,
        )

        # Persisting metadata is best-effort: the file is already stored and the
        # dashboard reads it back from local storage, so a database outage must
        # not block upload/analysis.
        try:
            with get_connection() as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        """
                        INSERT INTO data_files (
                            id,
                            organization_id,
                            uploaded_by,
                            original_filename,
                            storage_key,
                            file_type,
                            file_size_bytes,
                            mime_type,
                            status
                        )
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                        """,
                        (
                            metadata["file_id"],
                            organization_id,
                            UUID(user_id) if user_id else None,
                            file.filename or "",
                            metadata["storage_key"],
                            metadata["file_type"],
                            metadata["size_bytes"],
                            file.content_type,
                            metadata["status"],
                        ),
                    )
        except Exception:
            logger.exception("Failed to record uploaded file metadata in the database")

        return UploadResponse(
            file_token=create_token(metadata["file_id"], FILE_TOKEN),
            **{
                key: value
                for key, value in metadata.items()
                if key != "uploaded_by"
            },
        )

    except UnsupportedFileTypeError:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Unsupported file type. Upload a PDF, CSV, XLSX, or XLS file.",
        ) from None

    except InvalidFileContentError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded file is empty or its contents do not match the file type.",
        ) from None

    except FileTooLargeError:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="The uploaded file exceeds the configured size limit.",
        ) from None

    except UploadConfigurationError:
        logger.exception("Upload size configuration is invalid")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="File upload is not configured correctly.",
        ) from None

    except OSError:
        logger.exception("Failed to store uploaded file")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to save uploaded file.",
        ) from None

    finally:
        file.file.close()
