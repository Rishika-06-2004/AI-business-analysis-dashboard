import logging

from fastapi import APIRouter, File, HTTPException, UploadFile, status

from app.schemas.upload import UploadResponse
from app.services.file_storage import (
    FileTooLargeError,
    InvalidFileContentError,
    UploadConfigurationError,
    UnsupportedFileTypeError,
    store_uploaded_file,
)


logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/upload", response_model=UploadResponse, status_code=status.HTTP_201_CREATED)
def upload_file(file: UploadFile = File(...)):
    try:
        metadata = store_uploaded_file(file.file, file.filename or "")
        return UploadResponse(**metadata)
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