from __future__ import annotations

from datetime import datetime

from app.models.schemas import InventoryRequest


def analyze_inventory(payload: InventoryRequest) -> dict:
    warning_days = int(payload.settings.get("expiryWarningDays", 7))
    low_stock_threshold = int(payload.settings.get("lowStockThreshold", 12))

    expiry_risks = []
    reorder_suggestions = []
    health_accumulator = []
    today = datetime.utcnow().date()

    for product in payload.products:
        score = 100
        reorder_floor = max(product.reorder_level, low_stock_threshold)

        if product.stock_level <= reorder_floor:
            suggested_order = max(reorder_floor * 2 - product.stock_level, reorder_floor)
            reorder_suggestions.append(
                {
                    "productId": product.id,
                    "name": product.name,
                    "currentStock": product.stock_level,
                    "suggestedOrder": int(suggested_order),
                }
            )
            score -= 25

        if payload.include_expiry and product.expiry_date:
            days_to_expiry = (product.expiry_date.date() - today).days
            if days_to_expiry <= warning_days:
                expiry_risks.append(
                    {
                        "productId": product.id,
                        "name": product.name,
                        "daysToExpiry": days_to_expiry,
                        "stock": product.stock_level,
                        "action": "discount" if days_to_expiry <= 5 else "monitor",
                    }
                )
                score -= 30 if days_to_expiry <= 3 else 15

        if product.stock_level == 0:
            score -= 35

        health_accumulator.append(max(score, 0))

    health_score = round(sum(health_accumulator) / len(health_accumulator), 2) if health_accumulator else 100

    return {
        "totalProducts": len(payload.products),
        "healthScore": health_score,
        "expiryRisks": sorted(expiry_risks, key=lambda item: item["daysToExpiry"]),
        "reorderSuggestions": sorted(reorder_suggestions, key=lambda item: item["currentStock"]),
        "confidence": 0.83,
        "modelVersion": "inventory-heuristic-v1",
        "reasoning": "Inventory health scores penalize imminent expiry, stockouts, and low-stock exposure against configured thresholds.",
    }
