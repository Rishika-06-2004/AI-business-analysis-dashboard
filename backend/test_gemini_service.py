import os
import unittest
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

from google.genai import errors

from app.services.gemini_service import (
    DEFAULT_EMBEDDING_MODEL,
    DEFAULT_GEMINI_MODEL,
    GeminiAPIError,
    GeminiConfigurationError,
    GeminiServiceError,
    InvalidGeminiRequestError,
    _chunk_text,
    generate_answer,
)


class GeminiServiceTests(unittest.TestCase):
    def test_generates_answer_from_question_and_file_content(self):
        client = MagicMock()
        client.models.generate_content.return_value.text = "  Revenue increased.  "

        with patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"}, clear=True):
            with patch("app.services.gemini_service.genai.Client", return_value=client) as client_factory:
                answer = generate_answer(
                    "What happened to revenue?",
                    {"pages": [{"page_number": 1, "text": "Revenue increased."}]},
                )

        self.assertEqual(answer, "Revenue increased.")
        client_factory.assert_called_once_with(api_key="test-key")
        generation_call = client.models.generate_content.call_args.kwargs
        self.assertEqual(generation_call["model"], DEFAULT_GEMINI_MODEL)
        self.assertIn("What happened to revenue?", generation_call["contents"])
        self.assertIn("Revenue increased.", generation_call["contents"])
        self.assertIn("information is insufficient", generation_call["contents"])

    def test_uses_configured_model(self):
        client = MagicMock()
        client.models.generate_content.return_value.text = "Answer"

        with patch.dict(
            os.environ,
            {"GEMINI_API_KEY": "test-key", "GEMINI_MODEL": "configured-model"},
            clear=True,
        ):
            with patch("app.services.gemini_service.genai.Client", return_value=client):
                generate_answer("Question?", "Context")

        self.assertEqual(
            client.models.generate_content.call_args.kwargs["model"],
            "configured-model",
        )

    def test_retrieves_relevant_chunks_for_large_content(self):
        client = MagicMock()
        client.models.generate_content.return_value.text = "Answer"

        content = ("filler " * 250) + "NEEDLE revenue spike " + ("filler " * 500)
        chunks = _chunk_text(content)
        relevant = next(
            index for index, chunk in enumerate(chunks) if "NEEDLE" in chunk
        )
        self.assertGreater(relevant, 0)

        vectors = [
            [1.0, 0.0] if index == relevant else [0.0, 1.0]
            for index in range(len(chunks))
        ]
        vectors.append([1.0, 0.0])  # question embedding
        client.models.embed_content.return_value.embeddings = [
            SimpleNamespace(values=vector) for vector in vectors
        ]

        with patch.dict(
            os.environ,
            {"GEMINI_API_KEY": "test-key", "GEMINI_MAX_CONTENT_CHARS": "3000"},
            clear=True,
        ):
            with patch(
                "app.services.gemini_service.genai.Client",
                return_value=client,
            ):
                generate_answer("Where did revenue spike?", content)

        embed_call = client.models.embed_content.call_args.kwargs
        self.assertEqual(embed_call["model"], DEFAULT_EMBEDDING_MODEL)
        self.assertEqual(embed_call["contents"][-1], "Where did revenue spike?")

        generation_call = client.models.generate_content.call_args.kwargs
        self.assertIn("NEEDLE", generation_call["contents"])

    def test_falls_back_to_keyword_selection_when_embedding_fails(self):
        client = MagicMock()
        client.models.generate_content.return_value.text = "Answer"
        client.models.embed_content.side_effect = RuntimeError("no embeddings")

        content = ("alpha beta " * 200) + "unique-topic " + ("gamma " * 300)

        with patch.dict(
            os.environ,
            {"GEMINI_API_KEY": "test-key", "GEMINI_MAX_CONTENT_CHARS": "1000"},
            clear=True,
        ):
            with patch(
                "app.services.gemini_service.genai.Client",
                return_value=client,
            ):
                with self.assertLogs(
                    "app.services.gemini_service", level="WARNING"
                ) as captured_logs:
                    answer = generate_answer("Tell me about unique-topic", content)

        self.assertEqual(answer, "Answer")
        self.assertIn("RAG retrieval failed", "\n".join(captured_logs.output))
        generation_call = client.models.generate_content.call_args.kwargs
        self.assertIn("unique-topic", generation_call["contents"])

    def test_missing_api_key_fails_without_creating_client(self):
        with patch.dict(os.environ, {"GEMINI_API_KEY": ""}, clear=True):
            with patch("app.services.gemini_service.genai.Client") as client_factory:
                with self.assertRaises(GeminiConfigurationError):
                    generate_answer("Question?", "Context")

        client_factory.assert_not_called()

    def test_api_error_is_sanitized(self):
        client = MagicMock()
        client.models.generate_content.side_effect = errors.APIError(
            503,
            {"error": {"message": "private provider detail"}},
        )

        with patch.dict(os.environ, {"GEMINI_API_KEY": "test-secret"}, clear=True):
            with patch("app.services.gemini_service.genai.Client", return_value=client):
                with self.assertLogs("app.services.gemini_service", level="WARNING") as captured_logs:
                    with self.assertRaises(GeminiAPIError) as raised_error:
                        generate_answer("Question?", "Context")

        self.assertNotIn("private provider detail", str(raised_error.exception))
        self.assertNotIn("test-secret", str(raised_error.exception))
        log_output = "\n".join(captured_logs.output)
        self.assertIn("http_status=503", log_output)
        self.assertNotIn("private provider detail", log_output)
        self.assertNotIn("test-secret", log_output)

    def test_unexpected_error_is_sanitized(self):
        client = MagicMock()
        client.models.generate_content.side_effect = RuntimeError("private detail")

        with patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"}, clear=True):
            with patch("app.services.gemini_service.genai.Client", return_value=client):
                with self.assertRaises(GeminiServiceError) as raised_error:
                    generate_answer("Question?", "Context")

        self.assertNotIn("private detail", str(raised_error.exception))

    def test_rejects_blank_question(self):
        with patch("app.services.gemini_service.genai.Client") as client_factory:
            with self.assertRaises(InvalidGeminiRequestError):
                generate_answer("  ", "Context")

        client_factory.assert_not_called()


if __name__ == "__main__":
    unittest.main()