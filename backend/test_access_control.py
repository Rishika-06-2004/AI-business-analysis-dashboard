import json
import os
import tempfile
import unittest
import uuid
from pathlib import Path
from unittest.mock import patch

from fastapi import HTTPException

from app.services.file_access import ensure_file_access
from app.utils.tokens import (
    FILE_TOKEN,
    SESSION_TOKEN,
    ExpiredTokenError,
    InvalidTokenError,
    create_token,
    decode_token,
)


class TokenTests(unittest.TestCase):
    def test_round_trip_session_token(self):
        token = create_token("user-1", SESSION_TOKEN)
        self.assertEqual(decode_token(token, SESSION_TOKEN)["sub"], "user-1")

    def test_wrong_kind_is_rejected(self):
        token = create_token("user-1", SESSION_TOKEN)
        with self.assertRaises(InvalidTokenError):
            decode_token(token, FILE_TOKEN)

    def test_tampered_token_is_rejected(self):
        token = create_token("user-1", SESSION_TOKEN)
        body, signature = token.split(".")
        with self.assertRaises(InvalidTokenError):
            decode_token(f"{body}.{signature[:-2]}aa", SESSION_TOKEN)

    def test_expired_token_is_rejected(self):
        token = create_token("user-1", SESSION_TOKEN, ttl_seconds=-1)
        with self.assertRaises(ExpiredTokenError):
            decode_token(token, SESSION_TOKEN)

    def test_token_is_bound_to_the_secret(self):
        with patch.dict(os.environ, {"SECRET_KEY": "first-secret"}):
            token = create_token("user-1", SESSION_TOKEN)
        with patch.dict(os.environ, {"SECRET_KEY": "second-secret"}):
            with self.assertRaises(InvalidTokenError):
                decode_token(token, SESSION_TOKEN)


class FileAccessTests(unittest.TestCase):
    def setUp(self):
        self.tempdir = tempfile.TemporaryDirectory()
        self.addCleanup(self.tempdir.cleanup)
        self.upload_dir = Path(self.tempdir.name)

        env = patch.dict(os.environ, {"UPLOAD_DIR": str(self.upload_dir)})
        env.start()
        self.addCleanup(env.stop)

        self.file_id = uuid.uuid4()
        (self.upload_dir / f"{self.file_id}.csv").write_text("a,b\n1,2\n")
        (self.upload_dir / f"{self.file_id}.json").write_text(
            json.dumps(
                {
                    "file_id": str(self.file_id),
                    "filename": "data.csv",
                    "file_type": "csv",
                    "status": "uploaded",
                    "size_bytes": 8,
                    "storage_key": f"{self.file_id}.csv",
                    "uploaded_by": "owner-1",
                }
            )
        )

    def test_owner_can_access(self):
        ensure_file_access(str(self.file_id), None, "owner-1")

    def test_valid_file_token_can_access(self):
        token = create_token(str(self.file_id), FILE_TOKEN)
        ensure_file_access(str(self.file_id), token, None)

    def test_file_token_for_another_file_is_rejected(self):
        token = create_token(str(uuid.uuid4()), FILE_TOKEN)
        with self.assertRaises(HTTPException) as context:
            ensure_file_access(str(self.file_id), token, None)
        self.assertEqual(context.exception.status_code, 403)

    def test_other_user_is_rejected(self):
        with self.assertRaises(HTTPException) as context:
            ensure_file_access(str(self.file_id), None, "someone-else")
        self.assertEqual(context.exception.status_code, 403)

    def test_missing_credentials_are_rejected(self):
        with self.assertRaises(HTTPException) as context:
            ensure_file_access(str(self.file_id), None, None)
        self.assertEqual(context.exception.status_code, 403)

    def test_unknown_file_is_left_to_the_reader(self):
        ensure_file_access(str(uuid.uuid4()), None, None)


if __name__ == "__main__":
    unittest.main()
