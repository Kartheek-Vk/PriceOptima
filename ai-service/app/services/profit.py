from __future__ import annotations

from app.models.schemas import ProfitRequest


def _average(values: list[float]) -> float:
    return sum(values) / len(values) if values else 0.0


def optimize_profit(payload: ProfitRequest) -> dict:
    baseline_units = _average([row.units_sold for row in payload.sales_history[-14:]]) or max(4.0, payload.product.stock_level / 14)
    competitor_average = _average([entry.price for entry in payload.competitor_prices]) or payload.product.current_price
    current_price = payload.product.current_price
    cost = payload.product.cost_price
    candidates = payload.candidate_prices or [
        round(current_price * 0.9, 2),
        round(current_price * 0.97, 2),
        round(current_price, 2),
        round(current_price * 1.05, 2),
        round(max(current_price * 1.1, competitor_average), 2),
    ]

    scenarios = []
    for price in sorted(set(candidates)):
        delta_ratio = (price - current_price) / max(current_price, 1)
        demand_multiplier = max(0.55, min(1.5, 1 - delta_ratio * 1.7 + ((competitor_average - price) / max(price, 1)) * 0.2))
        monthly_units = baseline_units * demand_multiplier * 30
        revenue = price * monthly_units
        profit = (price - cost) * monthly_units
        scenarios.append(
            {
                "price": round(price, 2),
                "projectedUnits": round(monthly_units),
                "projectedRevenue": round(revenue, 2),
                "projectedProfit": round(profit, 2),
            }
        )

    best = max(scenarios, key=lambda item: item["projectedProfit"])

    return {
        "currentPrice": round(current_price, 2),
        "bestScenario": best,
        "scenarios": scenarios,
        "confidence": 0.77,
        "modelVersion": "profit-heuristic-v1",
        "reasoning": "Scenario analysis compares projected monthly profit across candidate prices using short-term demand elasticity and competitor positioning.",
    }
