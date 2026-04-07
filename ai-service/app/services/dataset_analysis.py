from __future__ import annotations

from collections import Counter

from app.models.schemas import DatasetAnalysisRequest


def analyze_dataset(payload: DatasetAnalysisRequest) -> dict:
    rows = payload.rows

    if not rows:
        return {
            "summary": {
                "totalRows": 0,
                "confirmedRows": 0,
                "pendingRows": 0,
                "averagePrice": 0,
                "averageStock": 0,
                "totalSales": 0,
            },
            "insights": ["No dataset rows were provided for analysis."],
            "recommendation": "Add at least a few dataset rows before running analysis.",
            "explanation": "Analysis requires product, price, stock, event, and sales signals.",
        }

    total_rows = len(rows)
    confirmed_rows = sum(1 for row in rows if row.status == "confirmed")
    pending_rows = total_rows - confirmed_rows
    average_price = round(sum(row.price for row in rows) / total_rows, 2)
    average_stock = round(sum(row.stock for row in rows) / total_rows, 2)
    total_sales = sum(row.sales for row in rows)
    category_counter = Counter(row.category for row in rows)
    event_counter = Counter(row.event for row in rows if row.event)
    top_category = category_counter.most_common(1)[0][0]
    top_event = event_counter.most_common(1)[0][0] if event_counter else "Normal Day"
    best_seller = max(rows, key=lambda row: row.sales)
    low_stock_risk = [row.product for row in rows if row.stock <= max(5, row.sales // 2)]

    insights = [
        f"{top_category} is the most represented category in the dataset.",
        f"{best_seller.product} has the strongest sales signal at {best_seller.sales} units.",
        f"{confirmed_rows} of {total_rows} rows are already confirmed.",
    ]

    if low_stock_risk:
        insights.append(f"Low-stock risk is building for {', '.join(low_stock_risk[:3])}.")

    return {
        "summary": {
            "totalRows": total_rows,
            "confirmedRows": confirmed_rows,
            "pendingRows": pending_rows,
            "averagePrice": average_price,
            "averageStock": average_stock,
            "totalSales": total_sales,
            "topCategory": top_category,
            "topEvent": top_event,
        },
        "insights": insights,
        "recommendation": "Confirm high-sales rows first and replenish products where stock is trailing recent sales velocity.",
        "explanation": "The analysis compares price, stock, sales, validation status, and event tags to surface the strongest operational signals.",
    }
