
import logging
from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
    status,
)

from app.connection import get_connection
from app.dependencies import get_optional_user_id
from app.schemas.upload import (
    UploadCompleteRequest,
    UploadResponse,
    UploadUrlRequest,
    UploadUrlResponse,
)
from app.services.file_storage import (
    FileTooLargeError,
    InvalidFileContentError,
    StorageServiceError,
    UploadConfigurationError,
    UnsupportedFileTypeError,
    delete_storage_object,
    finalize_direct_upload,
    prepare_direct_upload,
    store_uploaded_file,
)
from app.utils.tokens import FILE_TOKEN, create_token


logger = logging.getLogger(__name__)
router = APIRouter()

UNSUPPORTED_FILE_DETAIL = (
    "Unsupported file type. Upload a PDF, CSV, "
    "XLSX, XLS, TXT, or MD file."
)


def _save_file_metadata(
    metadata: dict,
    organization_id: UUID | None,
    user_id: str | None,
) -> None:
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
                    VALUES (
                        %s, %s, %s, %s, %s,
                        %s, %s, %s, %s
                    )
                    """,
                    (
                        metadata["file_id"],
                        organization_id,
                        UUID(user_id) if user_id else None,
                        metadata["filename"],
                        metadata["storage_key"],
                        metadata["file_type"],
                        metadata["size_bytes"],
                        metadata["mime_type"],
                        metadata["status"],
                    ),
                )

    except Exception as database_error:
        logger.exception("Failed to save uploaded file metadata.")

        try:
            delete_storage_object(metadata["storage_key"])
        except Exception:
            logger.exception(
                "Could not clean up the uploaded Storage object."
            )

        raise HTTPException(
            status_code=503,
            detail=(
                "The file was uploaded, but its metadata "
                "could not be saved. Please try again."
            ),
        ) from database_error


def _upload_response(metadata: dict) -> UploadResponse:
    return UploadResponse(
        file_token=create_token(
            metadata["file_id"],
            FILE_TOKEN,
        ),
        **{
            key: value
            for key, value in metadata.items()
            if key not in ("uploaded_by", "mime_type")
        },
    )


@router.post(
    "/upload",
    response_model=UploadResponse,
    status_code=status.HTTP_201_CREATED,
)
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

        _save_file_metadata(metadata, organization_id, user_id)

        return _upload_response(metadata)

    except UnsupportedFileTypeError:
        raise HTTPException(
            status_code=415,
            detail=UNSUPPORTED_FILE_DETAIL,
        ) from None

    except InvalidFileContentError:
        raise HTTPException(
            status_code=400,
            detail=(
                "The uploaded file is empty or its contents "
                "do not match the file type."
            ),
        ) from None

    except FileTooLargeError:
        raise HTTPException(
            status_code=413,
            detail="The uploaded file exceeds the configured size limit.",
        ) from None

    except UploadConfigurationError:
        logger.exception("File upload configuration error.")

        raise HTTPException(
            status_code=500,
            detail="File upload is not configured correctly.",
        ) from None

    except StorageServiceError:
        logger.exception("Supabase Storage operation failed.")

        raise HTTPException(
            status_code=502,
            detail="Unable to store or access the uploaded file.",
        ) from None

    finally:
        file.file.close()


@router.post(
    "/upload-url",
    response_model=UploadUrlResponse,
)
def create_upload_url(request: UploadUrlRequest):
    """Return a signed Storage URL so the browser can upload directly."""

    try:
        target = prepare_direct_upload(request.filename)

    except UnsupportedFileTypeError:
        raise HTTPException(
            status_code=415,
            detail=UNSUPPORTED_FILE_DETAIL,
        ) from None

    except UploadConfigurationError:
        logger.exception("File upload configuration error.")

        raise HTTPException(
            status_code=500,
            detail="File upload is not configured correctly.",
        ) from None

    except StorageServiceError:
        logger.exception("Supabase Storage operation failed.")

        raise HTTPException(
            status_code=502,
            detail="Unable to prepare the file upload.",
        ) from None

    return UploadUrlResponse(
        file_id=UUID(target["file_id"]),
        filename=target["filename"],
        file_type=target["file_type"],
        upload_url=target["upload_url"],
    )


@router.post(
    "/upload-complete",
    response_model=UploadResponse,
    status_code=status.HTTP_201_CREATED,
)
def complete_upload(
    request: UploadCompleteRequest,
    user_id: str | None = Depends(get_optional_user_id),
):
    """Verify a direct Storage upload and record its metadata."""

    try:
        metadata = finalize_direct_upload(
            request.file_id,
            request.filename,
            uploaded_by=user_id,
        )

        _save_file_metadata(metadata, request.organization_id, user_id)

        return _upload_response(metadata)

    except UnsupportedFileTypeError:
        raise HTTPException(
            status_code=415,
            detail=UNSUPPORTED_FILE_DETAIL,
        ) from None

    except InvalidFileContentError:
        raise HTTPException(
            status_code=400,
            detail=(
                "The uploaded file was not found in storage "
                "or is empty."
            ),
        ) from None

    except FileTooLargeError:
        raise HTTPException(
            status_code=413,
            detail="The uploaded file exceeds the configured size limit.",
        ) from None

    except UploadConfigurationError:
        logger.exception("File upload configuration error.")

        raise HTTPException(
            status_code=500,
            detail="File upload is not configured correctly.",
        ) from None

    except StorageServiceError:
        logger.exception("Supabase Storage operation failed.")

        raise HTTPException(
            status_code=502,
            detail="Unable to verify the uploaded file.",
        ) from None
