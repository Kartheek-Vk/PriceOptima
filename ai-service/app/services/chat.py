from __future__ import annotations

import json
import os
from urllib import error, request

from app.models.schemas import ChatRequest


def classify_intent(message: str) -> str:
    text = message.lower()
    if any(keyword in text for keyword in ["restock", "stock", "inventory", "expiry"]):
        return "inventory_query"
    if any(keyword in text for keyword in ["price", "discount", "margin"]):
        return "price_optimization"
    if any(keyword in text for keyword in ["demand", "forecast", "sales"]):
        return "demand_forecast"
    if any(keyword in text for keyword in ["profit", "scenario", "revenue"]):
        return "profit_projection"
    return "general"


def _normalize_role(role: str) -> str:
    normalized = (role or "user").lower()
    if normalized in {"assistant", "system", "user"}:
        return normalized
    if normalized in {"ai", "bot"}:
        return "assistant"
    if normalized in {"human", "customer"}:
        return "user"
    return "user"


def _build_context_block(payload: ChatRequest) -> str:
    low_stock_products = payload.context.get("lowStockProducts", [])
    recent_alerts = payload.context.get("recentAlerts", [])
    low_stock_text = ", ".join(f"{item['name']} ({item['stock']} units)" for item in low_stock_products[:5]) or "none"
    alert_text = "; ".join(f"{item['severity']}: {item['message']}" for item in recent_alerts[:5]) or "none"
    return (
        "You are a retail AI copilot. Answer concisely but concretely, offer specific pricing, demand, and inventory guidance, "
        "and mention uncertainty when the context is thin.\n"
        f"Low stock products: {low_stock_text}.\n"
        f"Recent alerts: {alert_text}."
    )


def _call_openai(payload: ChatRequest) -> str | None:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        return None

    base_url = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1").rstrip("/")
    model = os.getenv("OPENAI_MODEL", "gpt-4.1-mini")
    messages = [{"role": "system", "content": _build_context_block(payload)}]
    messages.extend({"role": _normalize_role(item.role), "content": item.content} for item in payload.history[-8:])
    messages.append({"role": "user", "content": payload.message})

    req = request.Request(
        f"{base_url}/chat/completions",
        data=json.dumps({"model": model, "temperature": 0.4, "messages": messages}).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    try:
        with request.urlopen(req, timeout=25) as response:
            body = json.loads(response.read().decode("utf-8"))
            return body.get("choices", [{}])[0].get("message", {}).get("content")
    except (error.URLError, error.HTTPError, TimeoutError, json.JSONDecodeError):
        return None


def _fallback_response(payload: ChatRequest, intent: str) -> tuple[str, list[str]]:
    low_stock_products = payload.context.get("lowStockProducts", [])
    recent_alerts = payload.context.get("recentAlerts", [])

    if intent == "inventory_query":
        if low_stock_products:
            product_text = ", ".join(f"{item['name']} ({item['stock']} units)" for item in low_stock_products[:3])
            reply = f"Prioritize replenishment for {product_text}. These products are closest to stock pressure based on the current workspace context."
        else:
            reply = "No urgent low-stock products are loaded in context yet. Run inventory analysis or refresh the workspace data before committing a reorder."
        return reply, ["Analyze full inventory", "Show reorder list"]

    if intent == "price_optimization":
        alert_hint = recent_alerts[0]["message"] if recent_alerts else "No recent pricing alert is loaded"
        reply = f"Start with products where margin is healthy but conversion is soft. Current context hint: {alert_hint}. Use the pricing optimizer to compare protected margin against expected demand lift."
        return reply, ["Open pricing optimizer", "Run profit scenarios"]

    if intent == "demand_forecast":
        reply = "Demand projections improve when recent sell-through, pricing posture, and event timing agree. Use the demand panel to compare a short tactical horizon with a 30-day planning horizon."
        return reply, ["Forecast next 7 days", "Forecast next 30 days"]

    if intent == "profit_projection":
        reply = "Profit scenarios are strongest when you compare a small price ladder around the current price. Focus on options that protect margin without pushing demand down too sharply."
        return reply, ["Open profit view", "Optimize price"]

    alert_summary = recent_alerts[0]["message"] if recent_alerts else "No recent alert context is loaded."
    return (
        f"I can help with demand, pricing, inventory, and profit questions. Latest workspace alert: {alert_summary}",
        ["Show dashboard", "Check alerts"],
    )


def respond_to_chat(payload: ChatRequest) -> dict:
    intent = classify_intent(payload.message)
    openai_reply = _call_openai(payload)

    if openai_reply:
        reply = openai_reply
        _, suggestions = _fallback_response(payload, intent)
        source = "openai"
    else:
        reply, suggestions = _fallback_response(payload, intent)
        source = "fallback"

    return {
        "reply": reply,
        "intent": intent,
        "suggestions": suggestions,
        "source": source,
    }
