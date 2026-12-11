from uuid import UUID

from fastapi import HTTPException, status

from app.services.file_storage import get_uploaded_file
from app.utils.tokens import FILE_TOKEN, InvalidTokenError, decode_token


def ensure_file_access(
    file_id: str,
    file_token: str | None,
    user_id: str | None,
) -> None:
    """Allow access through the signed file token or through file ownership.

    Invalid or missing file ids are left to the file reader, which returns the
    appropriate 400/404 responses.
    """

    try:
        parsed_file_id = UUID(str(file_id))
    except (AttributeError, TypeError, ValueError):
        return

    stored_file = get_uploaded_file(parsed_file_id)
    if stored_file is None:
        return

    if file_token:
        try:
            payload = decode_token(file_token, expected_kind=FILE_TOKEN)
            if payload.get("sub") == str(parsed_file_id):
                return
        except InvalidTokenError:
            pass

    owner = stored_file.get("uploaded_by")
    if user_id and owner and str(owner) == str(user_id):
        return

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="You do not have access to this file.",
    )
