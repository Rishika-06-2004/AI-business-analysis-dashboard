
from datetime import date, datetime, timedelta
import math
import re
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


def _collect_data(uploaded_file: dict) -> tuple[list[str], list[dict]]:
    content = uploaded_file.get("content", {})
    sheets = content.get("sheets", [])

    if not sheets:
        raise ValueError(
            "Structured dashboard analytics currently supports "
            "CSV and Excel files."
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

    return {
        "file_id": uploaded_file.get("file_id"),
        "filename": uploaded_file.get("filename"),
        "summary": {
            "total_rows": len(rows),
            "total_columns": len(columns),
            "total_sheets": len(
                uploaded_file.get("content", {}).get("sheets", [])
            ),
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

