from fastapi import APIRouter, Depends, Header, HTTPException

from app.dependencies import get_optional_user_id
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.file_access import ensure_file_access
from app.services.file_reader import (
    InvalidFileIdError,
    UnreadableUploadedFileError,
    UploadedFileNotFoundError,
    read_uploaded_file,
)
from app.services.gemini_service import (
    GeminiAPIError,
    GeminiConfigurationError,
    GeminiServiceError,
    InvalidGeminiRequestError,
    generate_answer,
)


router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
def chat(
    request: ChatRequest,
    user_id: str | None = Depends(get_optional_user_id),
    file_token: str | None = Header(default=None, alias="X-File-Token"),
) -> ChatResponse:
    ensure_file_access(request.file_id, file_token, user_id)

    try:
        uploaded_file = read_uploaded_file(request.file_id)
    except InvalidFileIdError:
        raise HTTPException(status_code=400, detail="Invalid file_id.") from None
    except UploadedFileNotFoundError:
        raise HTTPException(status_code=404, detail="Uploaded file was not found.") from None
    except UnreadableUploadedFileError:
        raise HTTPException(status_code=422, detail="Uploaded file could not be read.") from None

    try:
        answer = generate_answer(request.question, uploaded_file["content"])
    except InvalidGeminiRequestError:
        raise HTTPException(status_code=422, detail="Question must not be empty.") from None
    except GeminiConfigurationError:
        raise HTTPException(status_code=503, detail="Gemini is not configured.") from None
    except GeminiAPIError:
        raise HTTPException(status_code=502, detail="Gemini could not generate an answer.") from None
    except GeminiServiceError:
        raise HTTPException(status_code=502, detail="Unable to generate an answer.") from None

    return ChatResponse(file_id=uploaded_file["file_id"], answer=answer)