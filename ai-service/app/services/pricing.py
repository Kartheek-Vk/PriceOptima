from __future__ import annotations

from app.models.schemas import PricingFeatureRequest, PricingRequest


CATEGORY_ANCHOR = {
    "beverages": 11.5,
    "snacks": 7.5,
    "dairy": 6.5,
    "frozen": 9.0,
    "produce": 5.5,
}


def _event_pressure(event_name: str) -> float:
    text = (event_name or "").lower()
    if any(keyword in text for keyword in ["holiday", "festival", "promo", "promotion"]):
        return 1.12
    if "weekend" in text:
        return 1.06
    return 1.0


def _average(values: list[float]) -> float:
    return sum(values) / len(values) if values else 0.0


def _baseline_units(payload: PricingRequest) -> float:
    recent = payload.sales_history[-14:] if payload.sales_history else []
    return _average([row.units_sold for row in recent]) or max(5.0, payload.product.stock_level / 12)


def recommend_price(payload: PricingFeatureRequest) -> dict:
    current_price = payload.price
    cost = max(current_price * 0.62, 0.5)
    baseline_units = payload.sales or max(4.0, payload.stock / 4)
    category_anchor = CATEGORY_ANCHOR.get(payload.category.lower(), current_price or 10.0)
    event_pressure = _event_pressure(payload.event)
    stock_pressure = 0.92 if payload.stock < baseline_units * 2 else 1.06 if payload.stock > baseline_units * 5 else 1.0
    min_allowed_price = max(cost * (1 + payload.minMargin), current_price * (1 - payload.maxDiscount))

    if payload.objective == "maximize_profit":
        target = max(category_anchor, current_price * 1.04)
    elif payload.objective == "maximize_revenue":
        target = max(min_allowed_price, current_price * 1.01)
    else:
        target = max(min_allowed_price, current_price * 0.9)

    recommended_price = round(max(min_allowed_price, target * event_pressure * stock_pressure), 2)
    delta_ratio = (recommended_price - current_price) / max(current_price, 1)
    demand_multiplier = max(0.58, min(1.45, (1 - delta_ratio * 1.6) * event_pressure))
    expected_units = baseline_units * demand_multiplier * 30
    projected_profit = round((recommended_price - cost) * expected_units, 2)
    demand_change_pct = round((demand_multiplier - 1) * 100)

    return {
        "currentPrice": round(current_price, 2),
        "recommendedPrice": recommended_price,
        "expectedDemandChange": f"{demand_change_pct:+d}%",
        "projectedProfit": projected_profit,
        "confidence": 0.81,
        "modelVersion": "pricing-heuristic-v2",
        "reasoning": "Recommendation blends objective, stock pressure, category anchor pricing, event-driven demand lift, and a protected margin floor.",
        "explanation": f"Recommended price for {payload.product} is {recommended_price:.2f}. The model adjusted around the current price using {payload.event.lower() if payload.event else 'normal conditions'} and available stock pressure.",
    }


def optimize_price(payload: PricingRequest) -> dict:
    current_price = payload.product.current_price
    cost = payload.product.cost_price
    competitor_average = _average([entry.price for entry in payload.competitor_prices]) or current_price
    baseline_units = _baseline_units(payload)
    min_margin = payload.constraints.get("minMargin", 0.1)
    max_discount = payload.constraints.get("maxDiscount", 0.3)
    min_allowed_price = max(cost / max(1 - min_margin, 0.01), current_price * (1 - max_discount))

    latest_event = ""
    if payload.sales_history:
        latest_event = payload.sales_history[-1].promotion

    event_pressure = _event_pressure(latest_event)

    if payload.objective == "maximize_profit":
        candidate = max(current_price * 1.03, competitor_average * 0.99)
    elif payload.objective == "maximize_revenue":
        candidate = max(min_allowed_price, competitor_average * 0.97)
    else:
        candidate = max(min_allowed_price, current_price * 0.88)

    recommended_price = round(max(min_allowed_price, candidate * event_pressure), 2)
    delta_ratio = (recommended_price - current_price) / max(current_price, 1)
    demand_multiplier = max(0.6, min(1.4, 1 - delta_ratio * 1.8))
    expected_units = baseline_units * demand_multiplier * 30
    projected_profit = round((recommended_price - cost) * expected_units, 2)
    demand_change_pct = round((demand_multiplier - 1) * 100)

    return {
        "currentPrice": round(current_price, 2),
        "recommendedPrice": recommended_price,
        "expectedDemandChange": f"{demand_change_pct:+d}%",
        "projectedProfit": projected_profit,
        "reasoning": "Recommendation balances tenant margin limits, competitor anchors, and objective-specific demand elasticity assumptions.",
        "confidence": 0.79,
        "modelVersion": "pricing-heuristic-v2",
        "explanation": f"Recommended price shifts from {current_price:.2f} to {recommended_price:.2f} after weighing margin protection, competitor anchors, and expected demand elasticity.",
    }
