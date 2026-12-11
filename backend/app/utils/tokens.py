"""Signed, expiring tokens for user sessions and file access.

HMAC-SHA256 from the standard library is used so no extra dependency is
required. Set SECRET_KEY in the environment for deployments; the development
fallback keeps local setups working.
"""

import base64
import hashlib
import hmac
import json
import os
import time


SESSION_TOKEN = "session"
FILE_TOKEN = "file"

DEV_SECRET = "insightflow-dev-secret-change-me"

SESSION_TTL_SECONDS = 60 * 60 * 24
FILE_TOKEN_TTL_SECONDS = 60 * 60 * 24


class InvalidTokenError(Exception):
    pass


class ExpiredTokenError(InvalidTokenError):
    pass


def _secret() -> bytes:
    return os.getenv("SECRET_KEY", DEV_SECRET).encode("utf-8")


def _b64encode(value: bytes) -> str:
    return base64.urlsafe_b64encode(value).rstrip(b"=").decode("ascii")


def _b64decode(value: str) -> bytes:
    padding = "=" * (-len(value) % 4)
    return base64.urlsafe_b64decode(value + padding)


def _sign(body: str) -> str:
    digest = hmac.new(_secret(), body.encode("ascii"), hashlib.sha256).digest()
    return _b64encode(digest)


def create_token(
    subject: str,
    kind: str,
    ttl_seconds: int | None = None,
    **claims: object,
) -> str:
    if ttl_seconds is None:
        ttl_seconds = (
            SESSION_TTL_SECONDS if kind == SESSION_TOKEN else FILE_TOKEN_TTL_SECONDS
        )

    payload = {
        "sub": str(subject),
        "kind": kind,
        "exp": int(time.time()) + ttl_seconds,
        **claims,
    }
    body = _b64encode(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    return f"{body}.{_sign(body)}"


def decode_token(token: str, expected_kind: str | None = None) -> dict:
    if not isinstance(token, str):
        raise InvalidTokenError("Token must be a string.")

    body, separator, signature = token.partition(".")
    if not body or not separator or not signature:
        raise InvalidTokenError("Malformed token.")

    if not hmac.compare_digest(signature, _sign(body)):
        raise InvalidTokenError("Invalid token signature.")

    try:
        payload = json.loads(_b64decode(body))
    except ValueError:
        raise InvalidTokenError("Malformed token payload.") from None

    if (
        not isinstance(payload, dict)
        or "sub" not in payload
        or "exp" not in payload
    ):
        raise InvalidTokenError("Malformed token payload.")

    if expected_kind and payload.get("kind") != expected_kind:
        raise InvalidTokenError("Unexpected token type.")

    try:
        expired = int(payload["exp"]) < int(time.time())
    except (TypeError, ValueError):
        raise InvalidTokenError("Malformed token payload.") from None

    if expired:
        raise ExpiredTokenError("Token has expired.")

    return payload
