
from datetime import date, datetime, timedelta
import csv
import io
import math
import re
from collections import Counter
from pathlib import Path
from typing import Any


# --------------------------------------------------
# BASIC DATA HELPERS
# --------------------------------------------------

def _normalize_name(name: str) -> str:
    return re.sub(r"[^a-z0-9]", "", str(name).lower())


def _to_number(value: Any) -> float | None:
    """Convert a value into a number when possible."""

    if value is None or isinstance(value, bool):
        return None

    if isinstance(value, (int, float)):
        number = float(value)
        return number if math.isfinite(number) else None

    text = str(value).strip()

    if not text:
        return None

    negative = text.startswith("(") and text.endswith(")")
    if negative:
        text = text[1:-1].strip()

    text = (
        text.replace(",", "")
        .replace("₹", "")
        .replace("$", "")
        .replace("€", "")
        .replace("£", "")
        .replace("%", "")
        .strip()
    )

    if not re.fullmatch(r"[+-]?(?:\d+\.?\d*|\.\d+)", text):
        return None

    try:
        number = float(text)
        if negative:
            number = -number
        return number if math.isfinite(number) else None
    except ValueError:
        return None


def _format_number(value: float) -> str:
    if value == int(value):
        return f"{int(value):,}"

    return f"{value:,.2f}".rstrip("0").rstrip(".")


def _make_kpi(value: float | int | None) -> dict | None:
    if value is None:
        return None

    return {
        "value": _format_number(float(value)),
        "change": "—",
        "up": False,
    }


def _find_column(columns: list[str], aliases: list[str]) -> str | None:
    normalized = {
        _normalize_name(column): column
        for column in columns
    }

    for alias in aliases:
        match = normalized.get(_normalize_name(alias))
        if match:
            return match

    return None


# Shared column aliases. _find_column normalizes names, so these match
# "Order Date", "order_date", "ORDERDATE", etc. alike.
DATE_ALIASES = [
    "order date", "date", "sale date", "sales date", "transaction date",
    "invoice date", "created at", "created date", "timestamp",
]

SALES_ALIASES = [
    "total sales", "sales", "revenue", "total revenue", "net sales",
    "gross sales", "sales amount", "total amount", "order amount",
    "line total", "amount", "revenue inr",
]

REGION_ALIASES = [
    "region", "territory", "location", "state", "country", "zone", "area",
]

PRODUCT_CODE_ALIASES = [
    "product code", "product id", "sku", "item code", "item id",
]

PRODUCT_NAME_ALIASES = [
    "product name", "product", "item name", "item", "description",
]

PRODUCT_LINE_ALIASES = [
    "product line", "product category", "category", "segment", "line",
]

QUANTITY_ALIASES = [
    "quantity ordered", "quantity", "qty", "units", "units sold",
    "order quantity",
]

ORDER_ID_ALIASES = [
    "order number", "order id", "order no", "invoice number", "invoice id",
    "transaction id", "transaction number",
]

CUSTOMER_ALIASES = [
    "customer name", "customer", "client name", "client",
    "customer id", "client id", "customer email", "email",
]

STATUS_ALIASES = [
    "status", "order status", "shipping status", "payment status",
]

CHANNEL_ALIASES = [
    "channel", "marketing channel", "source", "medium", "campaign name",
    "campaign", "segment", "deal size", "product line", "category",
]

_DATE_FORMATS = (
    "%Y-%m-%d",
    "%Y-%m-%d %H:%M:%S",
    "%Y-%m-%d %H:%M",
    "%m/%d/%Y",
    "%m/%d/%Y %H:%M",
    "%m/%d/%Y %H:%M:%S",
    "%d/%m/%Y",
    "%d-%m-%Y",
    "%m-%d-%Y",
    "%d %b %Y",
    "%d %B %Y",
    "%b %d, %Y",
    "%B %d, %Y",
)

_EXCEL_EPOCH = datetime(1899, 12, 30)


def _parse_datetime(value: Any) -> datetime | None:
    """Parse the many date shapes found in CSV/Excel exports."""

    if isinstance(value, datetime):
        return value
    if isinstance(value, date):
        return datetime(value.year, value.month, value.day)

    text = str(value).strip()
    if not text:
        return None

    # ISO-8601 (also handles "2026-01-05T10:30:00" and a trailing Z/offset).
    try:
        return datetime.fromisoformat(text.replace("Z", "+00:00")).replace(tzinfo=None)
    except ValueError:
        pass

    for date_format in _DATE_FORMATS:
        try:
            return datetime.strptime(text, date_format)
        except ValueError:
            continue

    # Excel serial dates (e.g. a CSV exported from a spreadsheet).
    serial = _to_number(text)
    if serial is not None and 20000 <= serial <= 80000:
        try:
            return _EXCEL_EPOCH + timedelta(days=serial)
        except (OverflowError, ValueError):
            return None

    return None


def _non_empty(value: Any) -> bool:
    return value is not None and str(value).strip() != ""


def _unique_count(values: list[Any]) -> int:
    unique = {
        str(value).strip().lower()
        for value in values
        if _non_empty(value)
    }
    return len(unique)


# --------------------------------------------------
# DATA EXTRACTION
# --------------------------------------------------


def _document_sections(content: dict) -> list[tuple[str, str]]:
    """Return labelled text sections for PDF, TXT and MD uploads."""

    sections: list[tuple[str, str]] = []

    pages = content.get("pages")
    if isinstance(pages, list):
        for index, page in enumerate(pages, start=1):
            if not isinstance(page, dict):
                continue
            text = page.get("text") or ""
            if str(text).strip():
                sections.append(
                    (f"Page {page.get('page_number', index)}", str(text))
                )

    text = content.get("text")
    if isinstance(text, str) and text.strip():
        sections.append(("Document", text))

    return sections


def _delimited_rows(text: str) -> list[list[str]] | None:
    """Parse text as a delimited table when it looks like one."""

    sample = "\n".join(
        line for line in text.splitlines()[:50] if line.strip()
    )

    if not sample:
        return None

    try:
        dialect = csv.Sniffer().sniff(sample, delimiters=",;\t|")
    except csv.Error:
        return None

    rows = [
        row
        for row in csv.reader(io.StringIO(text), dialect)
        if any(cell.strip() for cell in row)
    ]

    if len(rows) < 2:
        return None

    width = len(rows[0])

    if width < 2:
        return None

    consistent = sum(1 for row in rows if len(row) == width)

    if consistent / len(rows) < 0.6:
        return None

    return rows


def _whitespace_rows(text: str) -> list[list[str]] | None:
    """Parse space-aligned tables such as text extracted from a PDF."""

    rows = [
        re.split(r"\s{2,}", line.strip())
        for line in text.splitlines()
        if line.strip()
    ]

    widths = [len(row) for row in rows if 3 <= len(row) <= 12]

    if len(widths) < 5:
        return None

    width = Counter(widths).most_common(1)[0][0]
    aligned = [row for row in rows if len(row) == width]

    if len(aligned) < 5 or len(aligned) / len(rows) < 0.4:
        return None

    return aligned


def _table_sheet(sheet_name: str, table_rows: list[list[str]]) -> dict:
    """Convert a list of table rows (first row is the header) into a sheet."""

    columns: list[str] = []
    used_names: set[str] = set()

    for index, header in enumerate(table_rows[0], start=1):
        base_name = str(header).strip() or f"Column_{index}"
        name = base_name
        suffix = 2

        while name in used_names:
            name = f"{base_name}_{suffix}"
            suffix += 1

        columns.append(name)
        used_names.add(name)

    rows = []

    for values in table_rows[1:]:
        if not any(str(value).strip() for value in values):
            continue

        rows.append({
            column: (
                values[index] if index < len(values) else None
            )
            for index, column in enumerate(columns)
        })

    return {
        "sheet_name": sheet_name,
        "columns": columns,
        "rows": rows,
    }


def _numeric_table_rows(lines: list[str]) -> list[list[str]] | None:
    """Detect single-space separated numeric tables (common PDF exports).

    Rows such as ``10107 30 95.7 2 2871`` are recognized, and a header line
    with the same number of non-numeric fields is reused when present.
    """

    candidate_rows: list[list[str]] = []
    header_rows: list[list[str]] = []

    for line in lines:
        tokens = line.split()

        if len(tokens) < 2:
            continue

        numeric = sum(1 for token in tokens if _to_number(token) is not None)

        if numeric == len(tokens):
            candidate_rows.append(tokens)
        elif numeric == 0 and len(tokens) >= 3:
            header_rows.append(tokens)

    if len(candidate_rows) < 5:
        return None

    width = Counter(len(row) for row in candidate_rows).most_common(1)[0][0]

    if width < 2:
        return None

    rows = [row for row in candidate_rows if len(row) == width]

    if len(rows) < 5:
        return None

    header = next(
        (header for header in header_rows if len(header) == width),
        None,
    )

    return [
        header or [f"Column_{index}" for index in range(1, width + 1)],
        *rows,
    ]


def _document_sheets(content: dict, filename: Any) -> list[dict]:
    """Turn document text into sheets the dashboard analysis can use."""

    stem = Path(str(filename)).stem if filename else "Document"
    sections = _document_sections(content)

    sheets = []

    for label, text in sections:
        rows = _delimited_rows(text) or _whitespace_rows(text)

        if rows:
            sheets.append(_table_sheet(f"{stem} - {label}", rows))

    if sheets:
        return sheets

    # Single-space numeric tables (e.g. a PDF export of a dataset).
    numeric_rows = _numeric_table_rows(
        [
            line
            for _, text in sections
            for line in text.splitlines()
        ]
    )

    if numeric_rows:
        return [_table_sheet(f"{stem} - Table", numeric_rows)]

    # No table was found: profile the text so the dashboard still shows
    # something meaningful for a prose document.
    metric_rows = [
        {
            "section": label,
            "words": len(re.findall(r"[A-Za-z']+", text)),
            "characters": len(text),
            "numbers": len(re.findall(r"\d+(?:\.\d+)?", text)),
        }
        for label, text in sections
    ]

    if metric_rows:
        return [{
            "sheet_name": stem,
            "columns": ["section", "words", "characters", "numbers"],
            "rows": metric_rows,
        }]

    return []


def _collect_data(uploaded_file: dict) -> tuple[list[str], list[dict]]:
    content = uploaded_file.get("content", {})

    if not isinstance(content, dict):
        content = {}

    sheets = content.get("sheets", [])

    if not sheets:
        sheets = _document_sheets(content, uploaded_file.get("filename"))

    if not sheets:
        raise ValueError(
            "Dashboard analytics supports CSV, Excel, "
            "PDF and text files."
        )

    # Select the sheet containing the largest amount of data.
    main_sheet = max(
        sheets,
        key=lambda sheet: (
            len(sheet.get("rows", [])),
            len(sheet.get("columns", []))
        )
    )

    columns = main_sheet.get("columns", [])
    rows = main_sheet.get("rows", [])

    return columns, rows



# --------------------------------------------------
# COLUMN ANALYSIS
# --------------------------------------------------

def _analyze_columns(
    columns: list[str],
    rows: list[dict]
) -> tuple[list[dict], dict, dict]:

    column_details = []
    numeric_summaries = {}
    categorical_summaries = {}

    for column in columns:
        values = [
            row.get(column)
            for row in rows
            if _non_empty(row.get(column))
        ]

        numeric_values = [
            number
            for value in values
            if (number := _to_number(value)) is not None
        ]

        is_numeric = (
            len(values) > 0
            and len(numeric_values) / len(values) >= 0.7
        )

        if not values:
            data_type = "empty"
        elif is_numeric:
            data_type = "numeric"
        else:
            data_type = "categorical"

        column_details.append({
            "name": column,
            "data_type": data_type,
            "non_empty_count": len(values),
            "unique_count": _unique_count(values),
            "numeric_count": len(numeric_values),
        })

        if is_numeric:
            numeric_summaries[column] = {
                "sum": sum(numeric_values),
                "average": sum(numeric_values) / len(numeric_values),
                "minimum": min(numeric_values),
                "maximum": max(numeric_values),
                "count": len(numeric_values),
            }

        elif data_type == "categorical":
            counts = {}

            for value in values:
                label = str(value).strip()
                counts[label] = counts.get(label, 0) + 1

            top_values = sorted(
                counts.items(),
                key=lambda item: item[1],
                reverse=True
            )[:10]

            categorical_summaries[column] = [
                {
                    "label": label,
                    "count": count
                }
                for label, count in top_values
            ]

    return column_details, numeric_summaries, categorical_summaries


# --------------------------------------------------
# KPI CALCULATIONS
# --------------------------------------------------


def _calculate_kpis(
    columns: list[str],
    rows: list[dict],
    numeric_summaries: dict
) -> dict:

    # SALES DATASET COLUMNS
    sales_column = _find_column(columns, SALES_ALIASES)

    order_column = _find_column(columns, ORDER_ID_ALIASES)

    customer_column = _find_column(columns, CUSTOMER_ALIASES)

    # MARKETING DATASET COLUMNS
    spend_column = _find_column(columns, [
        "spend", "ad spend", "marketing spend",
        "advertising spend", "spend inr",
    ])

    impressions_column = _find_column(columns, [
        "impressions", "total impressions",
    ])

    clicks_column = _find_column(columns, [
        "clicks", "total clicks",
    ])

    conversions_column = _find_column(columns, [
        "conversions", "converted leads",
    ])

    ctr_column = _find_column(columns, [
        "ctr", "click through rate", "ctr %",
    ])

    conversion_rate_column = _find_column(columns, [
        "conversion rate", "conversion percentage",
        "conversion rate %",
    ])

    roas_column = _find_column(columns, [
        "roas", "return on ad spend",
    ])

    visitors_column = _find_column(columns, [
        "visitors", "website visitors", "sessions",
    ])

    # SALES KPIs
    total_sales = None

    if sales_column and sales_column in numeric_summaries:
        total_sales = numeric_summaries[sales_column]["sum"]

    
    orders = None

    is_marketing_dataset = any([
        spend_column,
        impressions_column,
        clicks_column,
        conversions_column,
        roas_column,
    ])

    if order_column:
        orders = _unique_count([
            row.get(order_column) for row in rows
        ])
    elif sales_column and total_sales is not None and not is_marketing_dataset:
        orders = len(rows)


    customers = None

    if customer_column:
        customers = _unique_count([
            row.get(customer_column) for row in rows
        ])

    average_order_value = None

    if total_sales is not None and orders:
        average_order_value = total_sales / orders

    # MARKETING KPIs
    def get_sum(column):
        if column and column in numeric_summaries:
            return numeric_summaries[column]["sum"]
        return None

    def get_average(column):
        if column and column in numeric_summaries:
            return numeric_summaries[column]["average"]
        return None

    total_spend = get_sum(spend_column)
    impressions = get_sum(impressions_column)
    clicks = get_sum(clicks_column)
    conversions = get_sum(conversions_column)

    ctr = get_average(ctr_column)
    conversion_rate = get_average(conversion_rate_column)
    average_roas = get_average(roas_column)

    # Calculate CTR if no CTR column exists.
    if ctr is None and impressions and clicks is not None:
        ctr = (clicks / impressions) * 100

    # Calculate conversion rate if no conversion rate column exists.
    if conversion_rate is None and conversions is not None:
        if visitors_column:
            visitors = get_sum(visitors_column)

            if visitors and visitors > 0:
                conversion_rate = (conversions / visitors) * 100
        elif clicks and clicks > 0:
            conversion_rate = (conversions / clicks) * 100

    # Normalize ratio-style percentages.
    if conversion_rate is not None and conversion_rate <= 1:
        conversion_rate *= 100

    if ctr is not None and ctr <= 1 and ctr > 0:
        ctr *= 100

    # Existing sales KPIs + new marketing KPIs.
   
    return {
        "totalSales": _make_kpi(
            None if is_marketing_dataset else total_sales
        ),
        "orders": _make_kpi(orders),
        "customers": _make_kpi(customers),
        "avgOrderValue": _make_kpi(
            None if is_marketing_dataset else average_order_value
        ),
        "conversionRate": _make_kpi(conversion_rate),

        "marketing": {
            "revenue": _make_kpi(total_sales),
            "spend": _make_kpi(total_spend),
            "impressions": _make_kpi(impressions),
            "clicks": _make_kpi(clicks),
            "conversions": _make_kpi(conversions),
            "ctr": _make_kpi(ctr),
            "conversionRate": _make_kpi(conversion_rate),
            "roas": _make_kpi(average_roas),
        },
    }



# --------------------------------------------------
# BUSINESS INSIGHTS
# --------------------------------------------------


def _generate_insights(
    rows: list[dict],
    columns: list[str],
    numeric_summaries: dict,
    categorical_summaries: dict,
) -> list[str]:

    insights = []

    insights.append(
        f"The uploaded dataset contains {len(rows):,} records "
        f"and {len(columns):,} columns."
    )

    # Identify important business columns.
    revenue_column = _find_column(columns, SALES_ALIASES)

    spend_column = _find_column(columns, [
        "spend", "ad spend", "marketing spend",
        "advertising spend", "spend inr"
    ])

    roas_column = _find_column(columns, [
        "roas", "return on ad spend"
    ])

    campaign_column = _find_column(columns, [
        "campaign name", "campaign"
    ])

    channel_column = _find_column(columns, [
        "channel", "marketing channel"
    ])

    region_column = _find_column(columns, REGION_ALIASES)

    # Marketing-specific insights.
    if channel_column and channel_column in categorical_summaries:
        values = categorical_summaries[channel_column]

        if values:
            insights.append(
                f"{values[0]['label']} has the highest number "
                f"of campaigns ({values[0]['count']})."
            )

    if region_column and region_column in categorical_summaries:
        values = categorical_summaries[region_column]

        if values:
            insights.append(
                f"{values[0]['label']} has the highest number "
                f"of records by region ({values[0]['count']})."
            )

    # Find the highest-revenue campaign.
    if revenue_column and campaign_column:
        valid_rows = [
            row for row in rows
            if row.get(campaign_column) not in (None, "")
            and _to_number(row.get(revenue_column)) is not None
        ]

        if valid_rows:
            best_campaign = max(
                valid_rows,
                key=lambda row: _to_number(row.get(revenue_column))
            )

            insights.append(
                f"{best_campaign[campaign_column]} generated the "
                f"highest revenue of "
                f"{_format_number(_to_number(best_campaign.get(revenue_column)))}."
            )

    # Show total spend when available.
    if spend_column and spend_column in numeric_summaries:
        total_spend = numeric_summaries[spend_column]["sum"]

        insights.append(
            f"Total marketing spend is {_format_number(total_spend)}."
        )

    # Show average ROAS when available.
    if roas_column and roas_column in numeric_summaries:
        average_roas = numeric_summaries[roas_column]["average"]

        insights.append(
            f"The average Return on Ad Spend (ROAS) is "
            f"{_format_number(average_roas)}."
        )

    # Generic fallback for datasets without marketing columns.
    if len(insights) == 1 and numeric_summaries:
        largest_column = max(
            numeric_summaries,
            key=lambda name: numeric_summaries[name]["sum"]
        )

        insights.append(
            f"{largest_column} has a total value of "
            f"{_format_number(numeric_summaries[largest_column]['sum'])}."
        )

    return insights


# --------------------------------------------------
# MAIN DASHBOARD ANALYSIS FUNCTION
# --------------------------------------------------

def analyze_uploaded_file(uploaded_file: dict) -> dict:

    columns, rows = _collect_data(uploaded_file)

    (
        column_details,
        numeric_summaries,
        categorical_summaries,
    ) = _analyze_columns(columns, rows)

    kpis = _calculate_kpis(
        columns,
        rows,
        numeric_summaries
    )

    sales_overview = _generate_sales_overview(columns, rows)
    sales_by_region = _generate_sales_by_region(columns, rows)
    sales_by_channel = _generate_sales_by_channel(columns, rows)
    all_products = _generate_top_products(columns, rows)
    top_products = all_products[:5]
    all_orders = _generate_recent_orders(columns, rows)
    recent_orders = all_orders[:5]

    insights = _generate_insights(
        rows,
        columns,
        numeric_summaries,
        categorical_summaries,
    )

    analysis = _build_analysis_profile(
        columns,
        rows,
        numeric_summaries,
        categorical_summaries,
        column_details,
        uploaded_file.get("filename"),
    )

    return {
        "file_id": uploaded_file.get("file_id"),
        "filename": uploaded_file.get("filename"),
        "analysis": analysis,
        "summary": {
            "total_rows": len(rows),
            "total_columns": len(columns),
            "total_sheets": len(
                uploaded_file.get("content", {}).get("sheets", [])
            ) or 1,
        },
        "kpis": kpis,
        "sales_overview": sales_overview,
        "sales_by_region": sales_by_region,
        "sales_by_channel": sales_by_channel,
        "top_products": top_products,
        "all_products": all_products,
        "recent_orders": recent_orders,
        "all_orders": all_orders,
        "columns": column_details,
        "numeric_summaries": numeric_summaries,
        "categorical_summaries": categorical_summaries,
        "preview": rows[:10],
        "insights": insights,
    }



def _generate_sales_overview(
    columns: list[str],
    rows: list[dict],
) -> list[dict]:

    date_column = _find_column(columns, DATE_ALIASES)
    sales_column = _find_column(columns, SALES_ALIASES)

    if not date_column or not sales_column:
        return []

    grouped_sales = {}

    for row in rows:
        parsed_date = _parse_datetime(row.get(date_column))
        sales_amount = _to_number(row.get(sales_column))

        if parsed_date is None or sales_amount is None:
            continue

        date_key = parsed_date.strftime("%Y-%m-%d")
        grouped_sales[date_key] = grouped_sales.get(date_key, 0) + sales_amount

    return [
        {
            "label": date_key,
            "value": round(sales_amount, 2),
        }
        for date_key, sales_amount in sorted(grouped_sales.items())
    ]



def _generate_sales_by_region(
    columns: list[str],
    rows: list[dict],
) -> list[dict]:

    region_column = _find_column(columns, REGION_ALIASES)
    sales_column = _find_column(columns, SALES_ALIASES)

    if not region_column or not sales_column:
        return []

    grouped_sales = {}

    for row in rows:
        region_value = row.get(region_column)
        sales_amount = _to_number(row.get(sales_column))

        if not _non_empty(region_value) or sales_amount is None:
            continue

        region_name = str(region_value).strip()
        grouped_sales[region_name] = (
            grouped_sales.get(region_name, 0) + sales_amount
        )

    return [
        {
            "region": region_name,
            "amount": round(sales_amount, 2),
        }
        for region_name, sales_amount in sorted(
            grouped_sales.items(),
            key=lambda item: item[1],
            reverse=True,
        )
    ]





def _generate_top_products(columns, rows):
    product_code_col = _find_column(columns, PRODUCT_CODE_ALIASES)
    product_name_col = _find_column(columns, PRODUCT_NAME_ALIASES)
    product_line_col = _find_column(columns, PRODUCT_LINE_ALIASES)
    sales_col = _find_column(columns, SALES_ALIASES)
    quantity_col = _find_column(columns, QUANTITY_ALIASES)

    if not sales_col:
        return []

    products = {}

    for row in rows:
        code_value = row.get(product_code_col) if product_code_col else None
        name_value = row.get(product_name_col) if product_name_col else None
        line_value = row.get(product_line_col) if product_line_col else None

        code = str(code_value).strip() if _non_empty(code_value) else ""
        name = str(name_value).strip() if _non_empty(name_value) else ""

        if not code:
            code = name
        if not code:
            continue

        if code not in products:
            products[code] = {
                "id": code,
                "name": name or code,
                "code": code,
                "product_line": str(line_value).strip() if _non_empty(line_value) else "Unknown",
                "sales": 0,
                "quantity": 0,
            }

        sales_amount = _to_number(row.get(sales_col))
        if sales_amount is not None:
            products[code]["sales"] += sales_amount

        quantity = _to_number(row.get(quantity_col)) if quantity_col else None
        if quantity is not None:
            products[code]["quantity"] += int(quantity)

    return sorted(
        products.values(),
        key=lambda product: product["sales"],
        reverse=True,
    )


def _generate_recent_orders(columns, rows):
    order_id_col = _find_column(columns, ORDER_ID_ALIASES)
    customer_col = _find_column(columns, CUSTOMER_ALIASES)
    date_col = _find_column(columns, DATE_ALIASES)
    sales_col = _find_column(columns, SALES_ALIASES)
    status_col = _find_column(columns, STATUS_ALIASES)

    if not sales_col:
        return []

    orders = {}

    for index, row in enumerate(rows):
        order_value = row.get(order_id_col) if order_id_col else None
        order_id = str(order_value).strip() if _non_empty(order_value) else f"Row {index + 1}"

        if order_id not in orders:
            customer_value = row.get(customer_col) if customer_col else None
            date_value = row.get(date_col) if date_col else None
            status_value = row.get(status_col) if status_col else None

            orders[order_id] = {
                "id": order_id,
                "order_id": order_id,
                "customer": str(customer_value).strip() if _non_empty(customer_value) else "Unknown",
                "date": str(date_value).strip() if _non_empty(date_value) else "",
                "amount": 0,
                "status": str(status_value).strip() if _non_empty(status_value) else "Unknown",
            }

        order_amount = _to_number(row.get(sales_col))
        if order_amount is not None:
            orders[order_id]["amount"] += order_amount

    def get_order_date(order):
        return _parse_datetime(order["date"]) or datetime.min

    return sorted(
        orders.values(),
        key=get_order_date,
        reverse=True,
    )


def _generate_sales_by_channel(columns, rows):
    channel_col = _find_column(columns, CHANNEL_ALIASES)
    sales_col = _find_column(columns, SALES_ALIASES)

    if not channel_col or not sales_col:
        return []

    grouped_sales = {}

    for row in rows:
        channel_value = row.get(channel_col)
        sales_amount = _to_number(row.get(sales_col))

        if not _non_empty(channel_value) or sales_amount is None:
            continue

        channel = str(channel_value).strip()
        grouped_sales[channel] = grouped_sales.get(channel, 0) + sales_amount

    total = sum(grouped_sales.values())

    return [
        {
            "channel": channel,
            "amount": round(sales_amount, 2),
            "pct": round((sales_amount / total) * 100, 2) if total else 0,
        }
        for channel, sales_amount in sorted(
            grouped_sales.items(),
            key=lambda item: item[1],
            reverse=True,
        )[:8]
    ]


# --------------------------------------------------
# GENERIC DATASET PROFILE
# --------------------------------------------------
# The helpers below turn any structured upload (CSV / Excel) into a
# dashboard description that is not tied to a single business domain.
# The dataset is profiled, its domain is guessed from the column names,
# and headings, KPIs, charts, a preview table and insights are produced.

_DOMAIN_HINTS = {
    "education": [
        "student", "score", "grade", "marks", "gpa", "cgpa", "exam",
        "math", "reading", "writing", "attendance", "semester", "course",
        "university", "college", "department", "degree", "faculty",
        "subject", "percentage", "education", "test preparation", "study",
    ],
    "marketing": [
        "spend", "impression", "click", "conversion", "ctr", "roas",
        "campaign", "channel", "reach", "engagement", "ads", "ad spend",
        "leads", "visitors", "sessions", "bounce",
    ],
    "sales": [
        "sales", "revenue", "order", "product", "customer", "quantity",
        "price", "discount", "profit", "region", "payment", "invoice",
        "sku", "units", "margin", "ship",
    ],
    "hr": [
        "employee", "salary", "designation", "attrition", "joining",
        "experience", "gender", "age", "performance rating", "department",
        "manager", "leave", "headcount",
    ],
    "finance": [
        "amount", "balance", "debit", "credit", "transaction", "account",
        "expense", "income", "tax", "budget", "cash", "profit",
    ],
}

_DOMAIN_TITLES = {
    "education": "Student Performance Dashboard",
    "university": "University Analytics Dashboard",
    "marketing": "Marketing Performance Dashboard",
    "sales": "Sales Performance Dashboard",
    "hr": "Workforce & HR Dashboard",
    "finance": "Financial Analysis Dashboard",
    "generic": "Dataset Analytics Dashboard",
}

_DOMAIN_SUBTITLES = {
    "education": "Scores, subject performance and student group breakdowns.",
    "university": "Enrollment, department and academic performance overview.",
    "marketing": "Campaign spend, reach and conversion performance.",
    "sales": "Revenue, orders and product performance.",
    "hr": "Headcount, compensation and workforce distribution.",
    "finance": "Income, expenses and financial transaction breakdown.",
    "generic": "Automatically generated profile of your uploaded dataset.",
}

_UNIVERSITY_HINTS = [
    "university", "college", "faculty", "semester", "cgpa", "degree",
    "enrollment", "roll no", "student id", "academic year",
]

_KPI_ID_HINTS = ["id", "code", "zip", "phone", "index", "number"]

_KPI_MONEY_HINTS = [
    "sales", "revenue", "amount", "price", "spend", "cost", "salary",
    "income", "profit", "budget", "fee", "payment", "balance", "expense",
    "total", "value",
]

_KPI_SCORE_HINTS = [
    "score", "grade", "gpa", "cgpa", "marks", "percentage", "percent",
    "rate", "rating", "attendance", "ctr", "roas", "age", "experience",
]

_KPI_COUNT_HINTS = [
    "quantity", "qty", "units", "count", "orders", "visitors", "clicks",
    "impressions", "students", "employees", "conversions",
]


def _matches_hint(name: Any, hints: list[str]) -> bool:
    """Return True when a column name matches one of the hint words."""

    normalized = _normalize_name(name)
    tokens = set(re.findall(r"[a-z0-9]+", str(name).lower()))

    for hint in hints:
        key = _normalize_name(hint)
        if not key:
            continue
        # Very short hints (id, age, ...) must match a whole word, while
        # longer hints may appear anywhere in the normalized name.
        if len(key) <= 3:
            if key in tokens:
                return True
        elif key in normalized:
            return True

    return False


def _pretty_name(name: Any) -> str:
    words = re.split(r"[\s_]+", str(name).strip())
    pretty = []

    for word in words:
        if not word:
            continue
        if word.isupper():
            pretty.append(word)
        else:
            pretty.append(word[:1].upper() + word[1:])

    return " ".join(pretty)


def _detect_domain(columns: list[str]) -> str:
    scores = {
        domain: sum(1 for column in columns if _matches_hint(column, hints))
        for domain, hints in _DOMAIN_HINTS.items()
    }

    best_domain, best_score = max(scores.items(), key=lambda item: item[1])

    if best_score < 2:
        return "generic"

    return best_domain


def _build_kpis(
    columns: list[str],
    rows: list[dict],
    numeric_summaries: dict,
) -> list[dict]:

    candidates = []

    for index, column in enumerate(columns):
        summary = numeric_summaries.get(column)
        if summary is None:
            continue
        if _matches_hint(column, _KPI_ID_HINTS):
            continue

        if _matches_hint(column, _KPI_SCORE_HINTS):
            metric, priority = "average", 3
        elif _matches_hint(column, _KPI_MONEY_HINTS):
            metric, priority = "sum", 2
        elif _matches_hint(column, _KPI_COUNT_HINTS):
            metric, priority = "sum", 2
        else:
            metric, priority = "average", 1

        value = summary["average"] if metric == "average" else summary["sum"]

        candidates.append({
            "priority": priority,
            "index": index,
            "kpi": {
                "label": f"{'Avg' if metric == 'average' else 'Total'} {_pretty_name(column)}",
                "value": _format_number(round(value, 2)),
                "hint": "Average" if metric == "average" else "Sum",
            },
        })

    candidates.sort(key=lambda item: (-item["priority"], item["index"]))
    kpis = [item["kpi"] for item in candidates[:4]]

    if len(kpis) < 4:
        kpis.insert(0, {
            "label": "Records",
            "value": _format_number(len(rows)),
            "hint": "Rows analyzed",
        })

    return kpis[:5]


def _group_average(
    rows: list[dict],
    category_column: str,
    numeric_column: str,
    limit: int = 10,
) -> list[dict]:

    groups: dict[str, list[float]] = {}

    for row in rows:
        label_value = row.get(category_column)
        number = _to_number(row.get(numeric_column))

        if not _non_empty(label_value) or number is None:
            continue

        groups.setdefault(str(label_value).strip(), []).append(number)

    items = [
        {"label": label, "value": round(sum(values) / len(values), 2)}
        for label, values in groups.items()
        if values
    ]

    items.sort(key=lambda item: item["value"], reverse=True)
    return items[:limit]


def _build_charts(
    columns: list[str],
    rows: list[dict],
    numeric_summaries: dict,
    categorical_summaries: dict,
    column_details: list[dict],
    domain: str,
) -> list[dict]:

    charts: list[dict] = []
    unique_counts = {
        item["name"]: item["unique_count"]
        for item in column_details
    }

    numeric_columns = [
        column
        for column in columns
        if column in numeric_summaries
        and not _matches_hint(column, _KPI_ID_HINTS)
    ]

    if not numeric_columns:
        numeric_columns = [
            column for column in columns if column in numeric_summaries
        ]
    categorical_columns = [
        column
        for column in columns
        if column in categorical_summaries
        and 2 <= unique_counts.get(column, 0) <= 20
        and not _matches_hint(column, _KPI_ID_HINTS)
    ]

    def category_priority(column: str) -> int:
        score = 0
        if _matches_hint(column, _DOMAIN_HINTS.get(domain, [])):
            score += 3
        unique = unique_counts.get(column, 0)
        if 2 <= unique <= 8:
            score += 2
        elif unique <= 12:
            score += 1
        return score

    categorical_columns.sort(key=category_priority, reverse=True)

    # 1. Time series when a date-like column exists.
    date_column = _find_column(columns, DATE_ALIASES)

    if date_column and numeric_columns:
        metric_column = numeric_columns[0]
        for candidate in numeric_columns:
            if _matches_hint(candidate, _KPI_MONEY_HINTS + _KPI_SCORE_HINTS):
                metric_column = candidate
                break

        pairs = []
        for row in rows:
            parsed_date = _parse_datetime(row.get(date_column))
            value = _to_number(row.get(metric_column))
            if parsed_date is not None and value is not None:
                pairs.append((parsed_date, value))

        distinct_days = {moment.strftime("%Y-%m-%d") for moment, _ in pairs}
        date_format = "%Y-%m" if len(distinct_days) > 20 else "%Y-%m-%d"

        grouped: dict[str, float] = {}
        for moment, value in pairs:
            key = moment.strftime(date_format)
            grouped[key] = grouped.get(key, 0) + value

        points = [
            {"label": key, "value": round(value, 2)}
            for key, value in sorted(grouped.items())
        ][-18:]

        if points:
            charts.append({
                "id": "trend",
                "title": f"{_pretty_name(metric_column)} Over Time",
                "subtitle": f"Total by period ({_pretty_name(date_column)})",
                "type": "line",
                "data": points,
                "value_label": _pretty_name(metric_column),
            })

    # 2. Comparison of numeric column averages.
    if len(numeric_columns) >= 2:
        score_columns = [
            column
            for column in numeric_columns
            if _matches_hint(column, _KPI_SCORE_HINTS)
        ]
        overview_columns = (score_columns or numeric_columns)[:6]

        charts.append({
            "id": "numeric-overview",
            "title": (
                "Average Score by Subject"
                if domain == "education"
                and any(
                    _matches_hint(
                        column,
                        ["score", "marks", "math", "reading", "writing", "grade", "exam"],
                    )
                    for column in overview_columns
                )
                else "Average Value by Metric"
            ),
            "subtitle": "Mean of each numeric column",
            "type": "bar",
            "data": [
                {
                    "label": _pretty_name(column),
                    "value": round(numeric_summaries[column]["average"], 2),
                }
                for column in overview_columns
            ],
            "value_label": "Average",
        })

    # 3. Average metric for the most relevant category.
    used_categories: set[str] = set()

    if categorical_columns and numeric_columns:
        category = (
            categorical_columns[1]
            if len(categorical_columns) > 1
            else categorical_columns[0]
        )

        metric_column = numeric_columns[0]
        for candidate in numeric_columns:
            if _matches_hint(candidate, _KPI_SCORE_HINTS):
                metric_column = candidate
                break

        group_data = _group_average(rows, category, metric_column)

        if group_data:
            used_categories.add(category)
            charts.append({
                "id": "group-comparison",
                "title": (
                    f"Average {_pretty_name(metric_column)} "
                    f"by {_pretty_name(category)}"
                ),
                "subtitle": "Group comparison",
                "type": "bar",
                "data": group_data,
                "value_label": _pretty_name(metric_column),
            })

    # 4. Category distributions (bar, then donut).
    distribution_index = 0

    for category in [
        column for column in categorical_columns if column not in used_categories
    ]:
        data = categorical_summaries.get(category) or []
        if not data:
            continue

        charts.append({
            "id": f"category-{_normalize_name(category)}",
            "title": f"{_pretty_name(category)} Distribution",
            "subtitle": f"Records grouped by {_pretty_name(category).lower()}",
            "type": "bar" if distribution_index % 2 == 0 else "donut",
            "data": [
                {"label": item["label"], "value": item["count"]}
                for item in data
            ],
            "value_label": "Records",
        })
        distribution_index += 1

        if len(charts) >= 4:
            break

    # 5. Histogram fallback when fewer than four charts were found.
    if len(charts) < 4 and numeric_columns:
        column = numeric_columns[0]
        values = [
            number
            for row in rows
            if (number := _to_number(row.get(column))) is not None
        ]

        if len(values) >= 4 and max(values) > min(values):
            low, high = min(values), max(values)
            bins = 6
            width = (high - low) / bins
            counts = [0] * bins

            for value in values:
                index = min(int((value - low) / width), bins - 1)
                counts[index] += 1

            charts.append({
                "id": "distribution",
                "title": f"{_pretty_name(column)} Distribution",
                "subtitle": "How values are spread",
                "type": "histogram",
                "data": [
                    {
                        "label": (
                            f"{_format_number(low + index * width)}"
                            f"–{_format_number(low + (index + 1) * width)}"
                        ),
                        "value": counts[index],
                    }
                    for index in range(bins)
                ],
                "value_label": "Records",
            })

    return charts[:4]


def _build_dataset_insights(
    columns: list[str],
    rows: list[dict],
    numeric_summaries: dict,
    categorical_summaries: dict,
    column_details: list[dict],
) -> list[str]:

    insights = [
        f"Analyzed {len(rows):,} records across {len(columns)} columns."
    ]

    ranked_numeric = sorted(
        numeric_summaries.items(),
        key=lambda item: item[1]["average"],
        reverse=True,
    )

    for column, summary in ranked_numeric[:2]:
        insights.append(
            f"{_pretty_name(column)} averages "
            f"{_format_number(round(summary['average'], 2))} "
            f"(range {_format_number(summary['minimum'])}"
            f"–{_format_number(summary['maximum'])})."
        )

    if len(ranked_numeric) >= 2:
        high_column, high_summary = ranked_numeric[0]
        low_column, low_summary = ranked_numeric[-1]

        insights.append(
            f"{_pretty_name(high_column)} has the highest average "
            f"({_format_number(round(high_summary['average'], 2))}) while "
            f"{_pretty_name(low_column)} is lowest "
            f"({_format_number(round(low_summary['average'], 2))})."
        )

    added_categories = 0

    for column, values in categorical_summaries.items():
        if added_categories >= 2:
            break
        if not values or _matches_hint(column, _KPI_ID_HINTS):
            continue

        top = values[0]
        total = sum(item["count"] for item in values) or 1

        insights.append(
            f"{top['label']} is the most common "
            f"{_pretty_name(column).lower()} ({top['count']} records, "
            f"{top['count'] / total * 100:.0f}% of listed values)."
        )
        added_categories += 1

    missing_columns = [
        item for item in column_details
        if item["non_empty_count"] < len(rows)
    ]

    if missing_columns:
        insights.append(
            f"{len(missing_columns)} column(s) contain missing values, "
            f"starting with {_pretty_name(missing_columns[0]['name'])}."
        )

    return insights[:6]


def _build_analysis_profile(
    columns: list[str],
    rows: list[dict],
    numeric_summaries: dict,
    categorical_summaries: dict,
    column_details: list[dict],
    filename: Any,
) -> dict:
    """Describe the uploaded dataset so the UI can adapt to it."""

    domain = _detect_domain(columns)
    dataset_type = domain

    if domain == "education" and any(
        _matches_hint(column, _UNIVERSITY_HINTS)
        for column in columns
    ):
        dataset_type = "university"

    if dataset_type == "university":
        title = _DOMAIN_TITLES["university"]
    elif domain == "education":
        has_scores = any(
            _matches_hint(
                column,
                ["score", "grade", "marks", "exam", "math", "reading", "writing"],
            )
            for column in columns
        )
        title = (
            "Student Performance Dashboard"
            if has_scores
            else "Education Analytics Dashboard"
        )
    else:
        title = _DOMAIN_TITLES.get(dataset_type, _DOMAIN_TITLES["generic"])

    return {
        "dataset_type": dataset_type,
        "domain": domain,
        "title": title,
        "subtitle": _DOMAIN_SUBTITLES.get(
            dataset_type, _DOMAIN_SUBTITLES["generic"]
        ),
        "filename": filename,
        "kpis": _build_kpis(columns, rows, numeric_summaries),
        "charts": _build_charts(
            columns,
            rows,
            numeric_summaries,
            categorical_summaries,
            column_details,
            domain,
        ),
        "table": {
            "title": "Data Preview",
            "columns": columns[:8],
            "rows": [
                {column: row.get(column) for column in columns[:8]}
                for row in rows[:8]
            ],
        },
        "insights": _build_dataset_insights(
            columns,
            rows,
            numeric_summaries,
            categorical_summaries,
            column_details,
        ),
    }

