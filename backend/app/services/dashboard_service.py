
from datetime import datetime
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
    sales_column = _find_column(columns, [
        "total sales", "sales", "revenue",
        "total revenue", "net sales",
        "total amount", "order amount", "amount",
        "revenue inr",
    ])

    order_column = _find_column(columns, [
        "order id", "order number", "order no",
        "transaction id", "invoice id",
    ])

    customer_column = _find_column(columns, [
        "customer id", "customer name",
        "client id", "client name",
        "customer email", "email",
    ])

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
    revenue_column = _find_column(columns, [
        "revenue", "total revenue", "revenue inr",
        "sales", "total sales"
    ])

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

    region_column = _find_column(columns, [
        "region", "location", "state"
    ])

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

    date_column = _find_column(columns, [
        "date", "order date", "sale date",
        "transaction date", "created at",
    ])

    sales_column = _find_column(columns, [
        "total sales", "sales", "revenue",
        "total revenue", "net sales",
        "total amount", "order amount", "amount",
        "revenue inr",
    ])

    if not date_column or not sales_column:
        return []

    grouped_sales = {}

    for row in rows:
        date_value = row.get(date_column)
        sales_value = row.get(sales_column)

        if date_value is None or sales_value is None:
            continue

        try:
            if isinstance(date_value, datetime):
                parsed_date = date_value
            else:
                parsed_date = None

                for date_format in (
                    "%m/%d/%Y",
                    "%m/%d/%Y %H:%M",
                    "%Y-%m-%d",
                    "%Y-%m-%d %H:%M:%S",
                ):
                    try:
                        parsed_date = datetime.strptime(
                            str(date_value).strip(),
                            date_format,
                        )
                        break
                    except ValueError:
                        continue

                if parsed_date is None:
                    continue

            sales_amount = float(sales_value)
            date_key = parsed_date.strftime("%Y-%m-%d")

        except (ValueError, TypeError):
            continue

        grouped_sales[date_key] = (
            grouped_sales.get(date_key, 0) + sales_amount
        )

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

    region_column = _find_column(columns, [
        "territory", "region", "location",
        "state", "country",
    ])

    sales_column = _find_column(columns, [
        "total sales", "sales", "revenue",
        "total revenue", "net sales",
        "total amount", "order amount", "amount",
        "revenue inr",
    ])

    if not region_column or not sales_column:
        return []

    grouped_sales = {}

    for row in rows:
        region_value = row.get(region_column)
        sales_value = row.get(sales_column)

        if region_value is None or sales_value is None:
            continue

        region_name = str(region_value).strip()

        if not region_name:
            continue

        try:
            sales_amount = _to_number(sales_value)

            if sales_amount is None:
                continue

        except (ValueError, TypeError):
            continue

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
    column_map = {str(col).strip().lower(): col for col in columns}

    product_code_col = column_map.get("productcode")
    product_line_col = column_map.get("productline")
    sales_col = column_map.get("sales")
    quantity_col = column_map.get("quantityordered")

    if not product_code_col or not sales_col:
        return []

    products = {}

    for row in rows:
        product_code = row.get(product_code_col)
        product_line = row.get(product_line_col) if product_line_col else None

        if not product_code:
            continue

        code = str(product_code)

        if code not in products:
            products[code] = {
                "id": code,
                "name": code,
                "code": code,
                "product_line": str(product_line) if product_line else "Unknown",
                "sales": 0,
                "quantity": 0,
            }

        try:
            products[code]["sales"] += float(row.get(sales_col) or 0)
        except (ValueError, TypeError):
            pass

        if quantity_col:
            try:
                products[code]["quantity"] += int(float(row.get(quantity_col) or 0))
            except (ValueError, TypeError):
                pass

    top_products = sorted(
        products.values(),
        key=lambda product: product["sales"],
        reverse=True
    )

    return top_products




def _generate_recent_orders(columns, rows):
    column_map = {str(col).strip().lower(): col for col in columns}

    order_id_col = column_map.get("ordernumber")
    customer_col = column_map.get("customername")
    date_col = column_map.get("orderdate")
    sales_col = column_map.get("sales")
    status_col = column_map.get("status")

    if not order_id_col or not sales_col:
        return []

    orders = {}

    for row in rows:
        order_id = row.get(order_id_col)

        if order_id is None:
            continue

        order_id = str(order_id)

        if order_id not in orders:
            orders[order_id] = {
                "id": order_id,
                "order_id": order_id,
                "customer": str(row.get(customer_col) or "Unknown") if customer_col else "Unknown",
                "date": str(row.get(date_col) or "") if date_col else "",
                "amount": 0,
                "status": str(row.get(status_col) or "Unknown") if status_col else "Unknown",
            }

        try:
            orders[order_id]["amount"] += float(row.get(sales_col) or 0)
        except (ValueError, TypeError):
            pass

    from datetime import datetime

    def get_order_date(order):
        for date_format in ("%m/%d/%Y %H:%M", "%m/%d/%Y"):
            try:
                return datetime.strptime(order["date"], date_format)
            except (ValueError, TypeError):
                continue

        return datetime.min

    recent_orders = sorted(
        orders.values(),
        key=get_order_date,
        reverse=True
    )

    return recent_orders

