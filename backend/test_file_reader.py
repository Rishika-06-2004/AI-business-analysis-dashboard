import io
import unittest
import uuid
from unittest.mock import patch

import openpyxl
import xlrd

from app.services.file_reader import (
    InvalidFileIdError,
    UnreadableUploadedFileError,
    UploadedFileNotFoundError,
    read_uploaded_file,
)
from app.services.file_storage import store_uploaded_file


def make_text_pdf(text):
    content_stream = f"BT /F1 12 Tf 72 720 Td ({text}) Tj ET".encode("ascii")
    objects = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] "
        b"/Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
        b"<< /Length " + str(len(content_stream)).encode("ascii") + b" >>\n"
        b"stream\n" + content_stream + b"\nendstream",
    ]
    pdf = bytearray(b"%PDF-1.4\n")
    offsets = [0]
    for object_number, content in enumerate(objects, start=1):
        offsets.append(len(pdf))
        pdf.extend(f"{object_number} 0 obj\n".encode("ascii"))
        pdf.extend(content + b"\nendobj\n")

    xref_offset = len(pdf)
    pdf.extend(b"xref\n0 6\n0000000000 65535 f \n")
    for offset in offsets[1:]:
        pdf.extend(f"{offset:010d} 00000 n \n".encode("ascii"))
    pdf.extend(
        f"trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n{xref_offset}\n%%EOF\n".encode("ascii")
    )
    return bytes(pdf)


class FakeBucket:
    def __init__(self, objects):
        self.objects = objects

    def upload(self, key, data, file_options=None):
        self.objects[key] = bytes(data)
        return {"path": key}

    def download(self, key):
        if key not in self.objects:
            raise FileNotFoundError(key)
        return self.objects[key]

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


class FileReaderTests(unittest.TestCase):
    def setUp(self):
        self.objects = {}
        self.metadata = {}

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

        lookup = patch(
            "app.services.file_reader.get_uploaded_file",
            side_effect=lambda file_id: self.metadata.get(str(file_id)),
        )
        lookup.start()
        self.addCleanup(lookup.stop)

    def _upload(self, filename, contents):
        uploaded = store_uploaded_file(io.BytesIO(contents), filename)
        self.metadata[uploaded["file_id"]] = uploaded
        return uploaded

    def test_reads_text_file(self):
        uploaded = self._upload(
            "notes.txt",
            b"Revenue grew 10%.\nNext quarter looks strong.",
        )

        result = read_uploaded_file(uploaded["file_id"])

        self.assertEqual(
            result["content"]["text"],
            "Revenue grew 10%.\nNext quarter looks strong.",
        )

    def test_reads_markdown_file(self):
        uploaded = self._upload("notes.md", b"# Heading\n\n- item one\n")

        result = read_uploaded_file(uploaded["file_id"])

        self.assertEqual(result["content"]["text"], "# Heading\n\n- item one\n")

    def test_reads_csv_columns_and_rows(self):
        uploaded = self._upload("sales.csv", b"month,revenue\nJan,120\nFeb,140\n")

        result = read_uploaded_file(uploaded["file_id"])

        self.assertEqual(result["content"]["sheets"][0]["columns"], ["month", "revenue"])
        self.assertEqual(result["content"]["sheets"][0]["rows"][0], {"month": "Jan", "revenue": "120"})

    def test_reads_xlsx_sheet_names_columns_and_rows(self):
        workbook = openpyxl.Workbook()
        workbook.active.title = "Quarter 1"
        workbook.active.append(["month", "revenue"])
        workbook.active.append(["Jan", 120])
        second_sheet = workbook.create_sheet("Quarter 2")
        second_sheet.append(["month", "revenue"])
        second_sheet.append(["Apr", 180])
        output = io.BytesIO()
        workbook.save(output)
        uploaded = self._upload("sales.xlsx", output.getvalue())

        result = read_uploaded_file(uploaded["file_id"])

        self.assertEqual([sheet["sheet_name"] for sheet in result["content"]["sheets"]], ["Quarter 1", "Quarter 2"])
        self.assertEqual(result["content"]["sheets"][0]["rows"][0]["revenue"], 120)

    def test_reads_xls_sheet_data(self):
        uploaded = self._upload("legacy.xls", bytes.fromhex("D0CF11E0A1B11AE1") + b"test")

        class FakeCell:
            def __init__(self, value):
                self.value = value
                self.ctype = xlrd.XL_CELL_TEXT

        class FakeSheet:
            name = "Legacy"
            nrows = 2
            ncols = 2
            values = [["region", "sales"], ["West", 15]]

            def cell(self, row, column):
                return FakeCell(self.values[row][column])

        class FakeWorkbook:
            datemode = 0

            def sheets(self):
                return [FakeSheet()]

            def release_resources(self):
                pass

        with patch("app.services.file_reader.xlrd.open_workbook", return_value=FakeWorkbook()):
            result = read_uploaded_file(uploaded["file_id"])

        sheet = result["content"]["sheets"][0]
        self.assertEqual(sheet["sheet_name"], "Legacy")
        self.assertEqual(sheet["rows"][0], {"region": "West", "sales": 15})

    def test_reads_pdf_text_with_page_numbers(self):
        uploaded = self._upload("pages.pdf", make_text_pdf("Business data"))

        result = read_uploaded_file(uploaded["file_id"])

        self.assertEqual(result["content"]["pages"], [{"page_number": 1, "text": "Business data"}])

    def test_rejects_invalid_and_missing_file_ids(self):
        with self.assertRaises(InvalidFileIdError):
            read_uploaded_file("not-a-uuid")

        with self.assertRaises(UploadedFileNotFoundError):
            read_uploaded_file(uuid.uuid4())

    def test_reports_missing_stored_file(self):
        uploaded = self._upload("sales.csv", b"month,revenue\nJan,120\n")
        del self.objects[uploaded["storage_key"]]

        with self.assertRaises(UnreadableUploadedFileError):
            read_uploaded_file(uploaded["file_id"])

    def test_reports_unreadable_uploaded_file(self):
        uploaded = self._upload("broken.pdf", b"%PDF-1.7 not a real PDF")

        with self.assertRaises(UnreadableUploadedFileError):
            read_uploaded_file(uploaded["file_id"])


if __name__ == "__main__":
    unittest.main()