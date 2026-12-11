from fastapi import Depends, Header, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.utils.tokens import (
    SESSION_TOKEN,
    ExpiredTokenError,
    InvalidTokenError,
    decode_token,
)


bearer_scheme = HTTPBearer(auto_error=False)


def _unauthorized(detail: str) -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_optional_user_id(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> str | None:
    """Return the signed-in user id, or None when no session token is sent."""

    if credentials is None:
        return None

    try:
        payload = decode_token(credentials.credentials, expected_kind=SESSION_TOKEN)
    except ExpiredTokenError:
        raise _unauthorized("Your session has expired. Please sign in again.") from None
    except InvalidTokenError:
        raise _unauthorized("Invalid authentication token.") from None

    return payload["sub"]


def require_user_id(
    user_id: str | None = Depends(get_optional_user_id),
) -> str:
    if not user_id:
        raise _unauthorized("Authentication required.")
    return user_id


def get_file_token(
    x_file_token: str | None = Header(default=None, alias="X-File-Token"),
) -> str | None:
    return x_file_token
