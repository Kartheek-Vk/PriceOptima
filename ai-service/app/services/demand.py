from __future__ import annotations

from datetime import date, datetime, timedelta


from app.models.schemas import DemandFeatureRequest, DemandRequest


CATEGORY_BASELINE = {
    "beverages": 18.0,
    "snacks": 22.0,
    "dairy": 14.0,
    "frozen": 10.0,
    "produce": 16.0,
}


def _event_lift(event_name: str) -> float:
    text = (event_name or "").lower()
    if any(keyword in text for keyword in ["holiday", "festival", "black friday", "promo", "promotion"]):
        return 1.3
    if any(keyword in text for keyword in ["weekend", "sports", "campaign"]):
        return 1.15
    if any(keyword in text for keyword in ["clearance", "markdown"]):
        return 1.1
    return 1.0


def _average(values: list[float]) -> float:
    return sum(values) / len(values) if values else 0.0


def _build_prediction_rows(base_daily: float, horizon: int, event_name: str, start_date: date) -> list[dict]:
    predictions = []

    for offset in range(1, horizon + 1):
        target_date = start_date + timedelta(days=offset)
        weekday_factor = 1.08 if target_date.weekday() in {4, 5} else 0.94 if target_date.weekday() == 0 else 1.0
        event_factor = _event_lift(event_name)
        predicted = round(max(1, base_daily * weekday_factor * event_factor))
        confidence = round(min(0.95, 0.68 + min(horizon, 30) / 200 + (0.03 if event_factor > 1 else 0)), 2)
        predictions.append({"date": target_date.isoformat(), "predictedDemand": predicted, "confidence": confidence})

    return predictions


def predict_demand_features(payload: DemandFeatureRequest) -> dict:
    category_baseline = CATEGORY_BASELINE.get(payload.category.lower(), 12.0)
    sales_signal = payload.sales or max(4.0, payload.stock / 5)
    stock_signal = max(0.75, min(1.2, 1 + ((payload.stock - sales_signal * 4) / max(sales_signal * 8, 1)) * 0.15))
    price_anchor = max(category_baseline, 1)
    price_factor = max(0.78, min(1.18, 1 - ((payload.price - price_anchor) / price_anchor) * 0.18))
    base_daily = max(1.0, sales_signal * price_factor * stock_signal)
    predictions = _build_prediction_rows(base_daily, payload.horizon, payload.event, datetime.utcnow().date())
    predicted_demand = sum(item["predictedDemand"] for item in predictions)
    average_confidence = round(_average([item["confidence"] for item in predictions]), 2)

    return {
        "product": payload.product,
        "predictedDemand": predicted_demand,
        "predictions": predictions,
        "events": [{"name": payload.event, "impactFactor": _event_lift(payload.event)}] if payload.event else [],
        "averageConfidence": average_confidence,
        "modelVersion": "demand-heuristic-v2",
        "reasoning": "Forecast blends sales velocity, stock posture, category price sensitivity, weekday seasonality, and event lift.",
        "explanation": f"{payload.product} is projected to sell about {predicted_demand} units over the next {payload.horizon} days. The estimate adjusts for {payload.event.lower() if payload.event else 'normal trading conditions'} and the current price-to-category baseline.",
    }


def predict_demand(payload: DemandRequest) -> dict:
    sales = sorted(payload.sales_history, key=lambda item: item.date)
    recent = sales[-14:] if sales else []
    previous = sales[-28:-14] if len(sales) >= 28 else []
    base_daily = _average([entry.units_sold for entry in recent]) or max(4.0, payload.product.stock_level / 10)
    previous_average = _average([entry.units_sold for entry in previous]) or base_daily
    trend_factor = 1.0 if previous_average == 0 else max(0.8, min(1.4, base_daily / previous_average))

    competitor_average = _average([entry.price for entry in payload.competitor_prices]) or payload.product.current_price
    competitor_factor = 1 + ((competitor_average - payload.product.current_price) / max(payload.product.current_price, 1)) * 0.2
    competitor_factor = max(0.85, min(1.2, competitor_factor))

    event_map = {}
    for event in payload.calendar_events:
        event_map[event.date.date().isoformat()] = event

    anchor_date = sales[-1].date if sales else None
    if anchor_date is None and payload.product.expiry_date:
        anchor_date = payload.product.expiry_date
    if anchor_date is None and payload.calendar_events:
        anchor_date = payload.calendar_events[0].date
    start_date = anchor_date.date() if anchor_date else None
    if start_date is None:
        start_date = datetime.utcnow().date()

    predictions = []
    for offset in range(1, payload.horizon + 1):
        target_date = start_date + timedelta(days=offset)
        weekday_factor = 1.05 if target_date.weekday() in {4, 5} else 0.95 if target_date.weekday() == 0 else 1.0
        event = event_map.get(target_date.isoformat())
        event_factor = event.impactFactor if payload.include_events and event else 1.0
        event_factor *= _event_lift(event.event_type if event else "")
        predicted = round(max(1, base_daily * trend_factor * competitor_factor * weekday_factor * event_factor))
        confidence = round(min(0.95, 0.62 + min(len(sales), 60) / 200 + (0.05 if event else 0)), 2)
        predictions.append({"date": target_date.isoformat(), "predictedDemand": predicted, "confidence": confidence})

    events = [
        {
            "date": event.date.date().isoformat(),
            "name": event.event_type,
            "impactFactor": event.impactFactor,
        }
        for event in payload.calendar_events
        if payload.include_events
    ]

    predicted_demand = sum(item["predictedDemand"] for item in predictions)
    average_confidence = round(_average([item["confidence"] for item in predictions]), 2)

    return {
        "productId": payload.product.id,
        "predictedDemand": predicted_demand,
        "predictions": predictions,
        "events": events,
        "averageConfidence": average_confidence,
        "modelVersion": "demand-heuristic-v2",
        "reasoning": "Forecast blends recent sell-through, short-term trend, competitor price pressure, weekday seasonality, and calendar event lift.",
        "explanation": f"The next {payload.horizon} days are expected to total about {predicted_demand} units for {payload.product.name}. Demand rises when event lift or competitor price gaps improve conversion.",
    }
