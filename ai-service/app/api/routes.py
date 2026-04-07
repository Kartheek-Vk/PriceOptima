from __future__ import annotations

from fastapi import APIRouter

from app.models.schemas import (
    ApiResponse,
    ChatRequest,
    DatasetAnalysisRequest,
    DatasetRequest,
    DemandFeatureRequest,
    DemandRequest,
    InventoryRequest,
    PricingFeatureRequest,
    PricingRequest,
    ProfitRequest,
)
from app.services.chat import respond_to_chat
from app.services.dataset_analysis import analyze_dataset
from app.services.dataset_generator import generate_dataset
from app.services.demand import predict_demand, predict_demand_features
from app.services.inventory import analyze_inventory
from app.services.pricing import optimize_price, recommend_price
from app.services.profit import optimize_profit

router = APIRouter()


@router.get("/health")
def health() -> dict:
    return {"success": True, "data": {"service": "ai-service", "status": "healthy"}}


@router.get("/ready")
def ready() -> dict:
    return {"success": True, "data": {"service": "ai-service", "status": "ready"}}


@router.post("/predict/demand", response_model=ApiResponse)
def demand_endpoint(payload: DemandRequest) -> dict:
    return {"success": True, "data": predict_demand(payload)}


@router.post("/predict-demand", response_model=ApiResponse)
def demand_compat_endpoint(payload: DemandFeatureRequest) -> dict:
    return {"success": True, "data": predict_demand_features(payload)}


@router.post("/optimize/price", response_model=ApiResponse)
def pricing_endpoint(payload: PricingRequest) -> dict:
    return {"success": True, "data": optimize_price(payload)}


@router.post("/recommend-price", response_model=ApiResponse)
def pricing_compat_endpoint(payload: PricingFeatureRequest) -> dict:
    return {"success": True, "data": recommend_price(payload)}


@router.post("/analyze/inventory", response_model=ApiResponse)
def inventory_endpoint(payload: InventoryRequest) -> dict:
    return {"success": True, "data": analyze_inventory(payload)}


@router.post("/optimize/profit", response_model=ApiResponse)
def profit_endpoint(payload: ProfitRequest) -> dict:
    return {"success": True, "data": optimize_profit(payload)}


@router.post("/chat/respond", response_model=ApiResponse)
def chat_endpoint(payload: ChatRequest) -> dict:
    return {"success": True, "data": respond_to_chat(payload)}


@router.post("/chat", response_model=ApiResponse)
def chat_compat_endpoint(payload: ChatRequest) -> dict:
    return {"success": True, "data": respond_to_chat(payload)}


@router.post("/dataset/generate", response_model=ApiResponse)
def dataset_endpoint(payload: DatasetRequest) -> dict:
    return {"success": True, "data": generate_dataset(payload)}


@router.post("/analyze-dataset", response_model=ApiResponse)
def dataset_analysis_endpoint(payload: DatasetAnalysisRequest) -> dict:
    return {"success": True, "data": analyze_dataset(payload)}
