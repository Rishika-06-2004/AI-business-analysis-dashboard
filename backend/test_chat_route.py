import unittest
from unittest.mock import patch

from fastapi import HTTPException
from pydantic import ValidationError

from app.routes.chat import chat
from app.schemas.chat import ChatRequest
from app.services.file_reader import (
    InvalidFileIdError,
    UnreadableUploadedFileError,
    UploadedFileNotFoundError,
)
from app.services.gemini_service import (
    GeminiAPIError,
    GeminiConfigurationError,
    GeminiServiceError,
)


class ChatRouteTests(unittest.TestCase):
    def setUp(self):
        self.request = ChatRequest(file_id="uploaded-uuid", question="Summarize this file")
        self.file_content = {
            "file_id": "uploaded-uuid",
            "filename": "report.csv",
            "file_type": "csv",
            "content": {"sheets": [{"columns": ["revenue"], "rows": [{"revenue": "100"}]}]},
        }

    def test_reads_file_and_returns_generated_answer(self):
        with patch("app.routes.chat.read_uploaded_file", return_value=self.file_content) as read_file:
            with patch("app.routes.chat.generate_answer", return_value="Revenue is 100.") as generate:
                response = chat(self.request)

        self.assertEqual(response.model_dump(), {
            "file_id": "uploaded-uuid",
            "answer": "Revenue is 100.",
        })
        read_file.assert_called_once_with("uploaded-uuid")
        generate.assert_called_once_with("Summarize this file", self.file_content["content"])

    def test_rejects_blank_question(self):
        with self.assertRaises(ValidationError):
            ChatRequest(file_id="uploaded-uuid", question="  ")

    def test_maps_file_reader_errors(self):
        error_cases = [
            (InvalidFileIdError, 400),
            (UploadedFileNotFoundError, 404),
            (UnreadableUploadedFileError, 422),
        ]
        for error_type, status_code in error_cases:
            with self.subTest(error=error_type.__name__):
                with patch("app.routes.chat.read_uploaded_file", side_effect=error_type()):
                    with self.assertRaises(HTTPException) as raised_error:
                        chat(self.request)
                self.assertEqual(raised_error.exception.status_code, status_code)

    def test_maps_gemini_errors(self):
        error_cases = [
            (GeminiConfigurationError, 503),
            (GeminiAPIError, 502),
            (GeminiServiceError, 502),
        ]
        for error_type, status_code in error_cases:
            with self.subTest(error=error_type.__name__):
                with patch("app.routes.chat.read_uploaded_file", return_value=self.file_content):
                    with patch("app.routes.chat.generate_answer", side_effect=error_type()):
                        with self.assertRaises(HTTPException) as raised_error:
                            chat(self.request)
                self.assertEqual(raised_error.exception.status_code, status_code)


if __name__ == "__main__":
    unittest.main()