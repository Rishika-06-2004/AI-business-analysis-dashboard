import unittest

from app.services.dashboard_service import analyze_uploaded_file


def make_uploaded_file(columns, rows, filename="data.csv"):
    return {
        "file_id": "00000000-0000-0000-0000-000000000000",
        "filename": filename,
        "file_type": "csv",
        "content": {
            "sheets": [
                {
                    "sheet_name": "Sheet1",
                    "columns": columns,
                    "rows": rows,
                }
            ]
        },
    }


def make_document_uploaded_file(content, filename="document.pdf"):
    return {
        "file_id": "00000000-0000-0000-0000-000000000000",
        "filename": filename,
        "file_type": "pdf",
        "content": content,
    }


class DashboardServiceTests(unittest.TestCase):
    def test_snake_case_dataset_populates_every_chart(self):
        columns = [
            "order_id", "customer", "order_date", "product_code",
            "product_name", "product_line", "region", "quantity",
            "sales", "revenue",
        ]
        rows = [
            {"order_id": "1001", "customer": "Acme", "order_date": "2026-01-05",
             "product_code": "P-1", "product_name": "Widget A", "product_line": "Hardware",
             "region": "North", "quantity": 2, "sales": 1200, "revenue": 1200},
            {"order_id": "1002", "customer": "Globex", "order_date": "2026-01-07",
             "product_code": "P-2", "product_name": "Widget B", "product_line": "Software",
             "region": "South", "quantity": 5, "sales": 3400, "revenue": 3400},
            {"order_id": "1003", "customer": "Acme", "order_date": "2026-01-09",
             "product_code": "P-1", "product_name": "Widget A", "product_line": "Hardware",
             "region": "North", "quantity": 3, "sales": 1800, "revenue": 1800},
        ]

        result = analyze_uploaded_file(make_uploaded_file(columns, rows))

        self.assertEqual(result["summary"]["total_rows"], 3)
        self.assertEqual(
            [point["label"] for point in result["sales_overview"]],
            ["2026-01-05", "2026-01-07", "2026-01-09"],
        )
        self.assertEqual(result["sales_by_region"][0]["region"], "South")
        self.assertEqual(result["sales_by_region"][0]["amount"], 3400)

        # Duplicate product codes are aggregated instead of dropped.
        products = {item["code"]: item for item in result["top_products"]}
        self.assertEqual(len(products), 2)
        self.assertEqual(products["P-1"]["sales"], 3000)
        self.assertEqual(products["P-1"]["quantity"], 5)

        self.assertEqual(len(result["recent_orders"]), 3)
        self.assertEqual(result["recent_orders"][0]["id"], "1003")

        self.assertEqual(result["kpis"]["orders"]["value"], "3")
        self.assertEqual(result["kpis"]["customers"]["value"], "2")
        self.assertEqual(result["kpis"]["totalSales"]["value"], "6,400")

        self.assertEqual(
            {item["channel"] for item in result["sales_by_channel"]},
            {"Hardware", "Software"},
        )

    def test_currency_strings_and_mixed_date_formats(self):
        columns = ["Date", "Sales", "Region"]
        rows = [
            {"Date": "01/15/2026", "Sales": "₹ 1,200.50", "Region": "West"},
            {"Date": "2026-02-01T10:30:00", "Sales": "2,000", "Region": "East"},
            {"Date": "15/03/2026", "Sales": "(500)", "Region": "West"},
        ]

        result = analyze_uploaded_file(make_uploaded_file(columns, rows))

        self.assertEqual(
            [point["label"] for point in result["sales_overview"]],
            ["2026-01-15", "2026-02-01", "2026-03-15"],
        )
        self.assertEqual(result["sales_overview"][0]["value"], 1200.5)
        self.assertEqual(result["sales_overview"][2]["value"], -500)
        self.assertEqual(result["kpis"]["totalSales"]["value"], "2,700.5")

        # Regions are ranked by summed sales (East 2000, West 700.5).
        self.assertEqual(
            [(item["region"], item["amount"]) for item in result["sales_by_region"]],
            [("East", 2000), ("West", 700.5)],
        )

    def test_order_lines_are_grouped_per_order(self):
        columns = ["Order Number", "Customer Name", "Order Date", "Product Code", "Sales"]
        rows = [
            {"Order Number": "A1", "Customer Name": "Acme", "Order Date": "2026-01-02",
             "Product Code": "X", "Sales": 100},
            {"Order Number": "A1", "Customer Name": "Acme", "Order Date": "2026-01-02",
             "Product Code": "Y", "Sales": 50},
            {"Order Number": "A2", "Customer Name": "Globex", "Order Date": "2026-01-01",
             "Product Code": "X", "Sales": 25},
        ]

        result = analyze_uploaded_file(make_uploaded_file(columns, rows))

        self.assertEqual([order["id"] for order in result["recent_orders"]], ["A1", "A2"])
        self.assertEqual(result["recent_orders"][0]["amount"], 150)

        product_sales = {item["code"]: item["sales"] for item in result["top_products"]}
        self.assertEqual(product_sales, {"X": 125, "Y": 50})

    def test_excel_serial_date_is_understood(self):
        result = analyze_uploaded_file(
            make_uploaded_file(
                ["Order Date", "Sales"],
                [{"Order Date": 45000, "Sales": 10}],
            )
        )

        self.assertEqual(len(result["sales_overview"]), 1)
        self.assertTrue(result["sales_overview"][0]["label"].startswith("2023-"))

    def test_empty_content_raises_value_error(self):
        with self.assertRaises(ValueError):
            analyze_uploaded_file(
                {
                    "file_id": "00000000-0000-0000-0000-000000000000",
                    "filename": "document.pdf",
                    "content": {"pages": []},
                }
            )

    def test_pdf_with_table_text_is_analyzed(self):
        content = {
            "pages": [{
                "page_number": 1,
                "text": (
                    "order_id,customer,sales,region\n"
                    "1001,Acme,1200,North\n"
                    "1002,Globex,3400,South\n"
                    "1003,Acme,1800,North\n"
                ),
            }]
        }

        result = analyze_uploaded_file(make_document_uploaded_file(content))

        self.assertEqual(result["summary"]["total_rows"], 3)
        self.assertEqual(result["kpis"]["totalSales"]["value"], "6,400")
        self.assertEqual(result["kpis"]["customers"]["value"], "2")

    def test_text_file_with_tab_table_is_analyzed(self):
        content = {"text": "month\trevenue\nJan\t120\nFeb\t140\n"}

        result = analyze_uploaded_file(
            make_document_uploaded_file(content, filename="sales.txt")
        )

        self.assertEqual(result["summary"]["total_rows"], 2)
        self.assertEqual(result["columns"][0]["name"], "month")
        self.assertEqual(result["numeric_summaries"]["revenue"]["sum"], 260)

    def test_whitespace_aligned_pdf_table_is_analyzed(self):
        text = "\n".join([
            "Region    Sales     Orders",
            "North     1200      10",
            "South     3400      14",
            "East      1800      8",
            "West      900       4",
            "Central   600       3",
        ])

        result = analyze_uploaded_file(
            make_document_uploaded_file(
                {"pages": [{"page_number": 1, "text": text}]}
            )
        )

        self.assertEqual(result["summary"]["total_rows"], 5)
        self.assertEqual(result["columns"][0]["name"], "Region")

    def test_single_space_numeric_pdf_table_is_analyzed(self):
        pages = [
            {
                "page_number": 1,
                "text": (
                    "sales_data_sample\nPage 1\n"
                    "ORDERNUMBER QUANTITYORDERED PRICEEACH ORDERLINENUMBER SALES\n"
                    "10107 30 95.7 2 2871\n"
                    "10121 34 81.35 5 2765.9\n"
                    "10134 41 94.74 2 3884.34\n"
                ),
            },
            {
                "page_number": 2,
                "text": (
                    "sales_data_sample\nPage 2\n"
                    "10411 23 100 9 4140.23\n"
                    "10424 50 100 6 12001\n"
                    "10107 39 99.91 5 3896.49\n"
                ),
            },
        ]

        result = analyze_uploaded_file(
            make_document_uploaded_file({"pages": pages})
        )

        self.assertEqual(result["summary"]["total_rows"], 6)
        self.assertEqual(
            [column["name"] for column in result["columns"]],
            [
                "ORDERNUMBER", "QUANTITYORDERED", "PRICEEACH",
                "ORDERLINENUMBER", "SALES",
            ],
        )
        self.assertAlmostEqual(
            result["numeric_summaries"]["SALES"]["sum"],
            29558.96,
        )

    def test_prose_pdf_falls_back_to_document_profile(self):
        content = {
            "pages": [{
                "page_number": 1,
                "text": "Annual report. Revenue grew this year.",
            }]
        }

        result = analyze_uploaded_file(make_document_uploaded_file(content))

        self.assertEqual(result["summary"]["total_rows"], 1)
        self.assertEqual(
            [column["name"] for column in result["columns"]],
            ["section", "words", "characters", "numbers"],
        )

    def test_student_dataset_produces_adaptive_profile(self):
        columns = [
            "gender", "math score", "reading score", "writing score",
            "test preparation course",
        ]
        rows = [
            {"gender": "female", "math score": 60, "reading score": 70,
             "writing score": 72, "test preparation course": "completed"},
            {"gender": "male", "math score": 55, "reading score": 62,
             "writing score": 58, "test preparation course": "none"},
            {"gender": "female", "math score": 80, "reading score": 85,
             "writing score": 88, "test preparation course": "completed"},
        ]

        result = analyze_uploaded_file(
            make_uploaded_file(columns, rows, filename="StudentsPerformance.csv")
        )
        analysis = result["analysis"]

        self.assertEqual(analysis["dataset_type"], "education")
        self.assertEqual(analysis["title"], "Student Performance Dashboard")

        kpi_labels = [kpi["label"] for kpi in analysis["kpis"]]
        self.assertIn("Avg Math Score", kpi_labels)
        self.assertIn("Records", kpi_labels)

        self.assertTrue(analysis["charts"])
        for chart in analysis["charts"]:
            self.assertIn(chart["type"], {"bar", "donut", "line", "histogram"})
            for point in chart["data"]:
                self.assertIn("label", point)
                self.assertIn("value", point)

        self.assertTrue(analysis["insights"])
        self.assertEqual(len(analysis["table"]["columns"]), len(columns))

    def test_marketing_dataset_is_detected(self):
        columns = [
            "campaign", "channel", "spend", "impressions",
            "clicks", "conversions",
        ]
        rows = [
            {"campaign": "Spring", "channel": "Email", "spend": 1200,
             "impressions": 50000, "clicks": 2400, "conversions": 180},
            {"campaign": "Summer", "channel": "Social", "spend": 2400,
             "impressions": 90000, "clicks": 3100, "conversions": 260},
        ]

        analysis = analyze_uploaded_file(
            make_uploaded_file(columns, rows, filename="marketing.csv")
        )["analysis"]

        self.assertEqual(analysis["dataset_type"], "marketing")
        self.assertEqual(analysis["title"], "Marketing Performance Dashboard")
        self.assertIn(
            "Total Spend",
            [kpi["label"] for kpi in analysis["kpis"]],
        )


if __name__ == "__main__":
    unittest.main()
