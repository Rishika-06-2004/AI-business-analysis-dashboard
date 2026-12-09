
from uuid import UUID

from fastapi import APIRouter, HTTPException

from app.services.file_reader import (
    read_uploaded_file,
    InvalidFileIdError,
    UploadedFileNotFoundError,
    UnreadableUploadedFileError,
)

from app.services.dashboard_service import analyze_uploaded_file


router = APIRouter()


@router.get("/dashboard/{file_id}")
def get_dashboard(file_id: UUID):

    try:
        # Step 1: Read the uploaded file
        uploaded_file = read_uploaded_file(str(file_id))

        # Step 2: Analyze its contents
        dashboard_data = analyze_uploaded_file(uploaded_file)

        # Step 3: Return dashboard data
        return {
            "success": True,
            "dashboard": dashboard_data,
        }

    except InvalidFileIdError:
        raise HTTPException(
            status_code=400,
            detail="Invalid file ID."
        )

    except UploadedFileNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="Uploaded file not found."
        )

    except UnreadableUploadedFileError:
        raise HTTPException(
            status_code=422,
            detail="Unable to read the uploaded file."
        )

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="An unexpected error occurred while generating the dashboard."
        )
