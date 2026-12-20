import os
import unittest
import uuid
from unittest.mock import patch

from app.services.file_storage import (
    FileTooLargeError,
    InvalidFileContentError,
    UnsupportedFileTypeError,
    finalize_direct_upload,
    prepare_direct_upload,
)


class FakeBucket:
    def __init__(self, objects):
        self.objects = objects

    def create_signed_upload_url(self, key):
        return {
            "signed_url": f"https://storage.test/{key}?token=test-token",
            "token": "test-token",
            "path": key,
        }

    def exists(self, key):
        return key in self.objects

    def info(self, key):
        return {"size": len(self.objects[key])}

    def remove(self, keys):
        for key in keys:
            self.objects.pop(key, None)


class FakeStorage:
    def __init__(self, objects):
        self.objects = objects

    def from_(self, bucket):
        return FakeBucket(self.objects)


class FakeSupabase:
    def __init__(self, objects):
        self.storage = FakeStorage(objects)


class DirectUploadTests(unittest.TestCase):
    def setUp(self):
        self.objects = {}

        supabase = patch(
            "app.services.file_storage._get_supabase",
            side_effect=lambda: FakeSupabase(self.objects),
        )
        supabase.start()
        self.addCleanup(supabase.stop)

        bucket = patch(
            "app.services.file_storage._get_bucket",
            return_value="test-bucket",
        )
        bucket.start()
        self.addCleanup(bucket.stop)

    def test_prepares_a_signed_upload_target(self):
        target = prepare_direct_upload("Quarterly report.PDF")

        self.assertEqual(target["filename"], "Quarterly report.PDF")
        self.assertEqual(target["file_type"], "pdf")
        self.assertEqual(target["storage_key"], f"{target['file_id']}.pdf")
        self.assertIn(target["storage_key"], target["upload_url"])
        self.assertIn("token=test-token", target["upload_url"])

    def test_rejects_unsupported_extension(self):
        with self.assertRaises(UnsupportedFileTypeError):
            prepare_direct_upload("script.exe")

    def test_finalizes_an_uploaded_object(self):
        target = prepare_direct_upload("sales.csv")
        self.objects[target["storage_key"]] = b"month,revenue\nJan,120\n"

        metadata = finalize_direct_upload(target["file_id"], "sales.csv")

        self.assertEqual(metadata["file_id"], target["file_id"])
        self.assertEqual(metadata["file_type"], "csv")
        self.assertEqual(metadata["size_bytes"], 22)
        self.assertEqual(metadata["status"], "uploaded")

    def test_finalize_rejects_a_missing_object(self):
        target = prepare_direct_upload("sales.csv")

        with self.assertRaises(InvalidFileContentError):
            finalize_direct_upload(target["file_id"], "sales.csv")

    def test_finalize_rejects_a_mismatched_extension(self):
        target = prepare_direct_upload("sales.csv")
        self.objects[target["storage_key"]] = b"month,revenue\nJan,120\n"

        with self.assertRaises(InvalidFileContentError):
            finalize_direct_upload(target["file_id"], "sales.pdf")

    def test_finalize_rejects_an_oversized_object(self):
        target = prepare_direct_upload("sales.csv")
        self.objects[target["storage_key"]] = b"x" * 100

        with patch.dict(os.environ, {"MAX_UPLOAD_SIZE_BYTES": "10"}):
            with self.assertRaises(FileTooLargeError):
                finalize_direct_upload(target["file_id"], "sales.csv")

        self.assertNotIn(target["storage_key"], self.objects)

    def test_finalize_rejects_an_invalid_file_id(self):
        with self.assertRaises(InvalidFileContentError):
            finalize_direct_upload("not-a-uuid", "sales.csv")

    def test_finalize_accepts_uuid_objects(self):
        target = prepare_direct_upload("notes.txt")
        self.objects[target["storage_key"]] = b"hello"
        file_id = uuid.UUID(target["file_id"])

        metadata = finalize_direct_upload(file_id, "notes.txt")

        self.assertEqual(metadata["file_id"], str(file_id))


if __name__ == "__main__":
    unittest.main()
