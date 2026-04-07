from __future__ import annotations

from datetime import date, datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class AppBaseModel(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")


class ProductInput(AppBaseModel):
    id: str | None = None
    name: str
    category: str
    sku: str
    cost_price: float
    current_price: float
    stock_level: int
    reorder_level: int = 10
    expiry_date: datetime | None = None
    region: str = "global"


class SalesHistoryInput(AppBaseModel):
    date: datetime
    units_sold: int
    unit_price: float
    region: str = "global"
    channel: str = "store"
    promotion: str = "none"
    revenue: float


class CompetitorPriceInput(AppBaseModel):
    competitor: str
    price: float
    observed_at: datetime
    region: str = "global"


class CalendarEventInput(AppBaseModel):
    date: datetime
    event_type: str
    impactFactor: float = Field(ge=0.5, le=3.0)


class InventoryMovementInput(AppBaseModel):
    product_id: str | None = None
    type: Literal["IN", "OUT"]
    quantity: int = Field(ge=0)
    timestamp: datetime


class DemandRequest(AppBaseModel):
    product: ProductInput
    sales_history: list[SalesHistoryInput] = Field(default_factory=list)
    competitor_prices: list[CompetitorPriceInput] = Field(default_factory=list)
    calendar_events: list[CalendarEventInput] = Field(default_factory=list)
    horizon: int = Field(ge=1, le=60)
    include_events: bool = True
    region: str = "global"


class DemandFeatureRequest(AppBaseModel):
    product: str
    category: str = "General"
    price: float = Field(ge=0)
    stock: int = Field(ge=0)
    event: str = "Normal Day"
    sales: float = Field(ge=0)
    horizon: int = Field(default=7, ge=1, le=60)
    region: str = "global"


class PricingRequest(AppBaseModel):
    product: ProductInput
    sales_history: list[SalesHistoryInput] = Field(default_factory=list)
    competitor_prices: list[CompetitorPriceInput] = Field(default_factory=list)
    objective: Literal["maximize_profit", "maximize_revenue", "clear_inventory"]
    constraints: dict[str, float]


class PricingFeatureRequest(AppBaseModel):
    product: str
    category: str = "General"
    price: float = Field(ge=0)
    stock: int = Field(ge=0)
    event: str = "Normal Day"
    sales: float = Field(ge=0)
    objective: Literal["maximize_profit", "maximize_revenue", "clear_inventory"] = "maximize_profit"
    minMargin: float = Field(default=0.12, ge=0, le=1)
    maxDiscount: float = Field(default=0.25, ge=0, le=1)


class InventoryRequest(AppBaseModel):
    products: list[ProductInput]
    movements: list[InventoryMovementInput] = Field(default_factory=list)
    settings: dict[str, Any] = Field(default_factory=dict)
    category: str | None = None
    include_expiry: bool = True


class ProfitRequest(AppBaseModel):
    product: ProductInput
    sales_history: list[SalesHistoryInput] = Field(default_factory=list)
    competitor_prices: list[CompetitorPriceInput] = Field(default_factory=list)
    candidate_prices: list[float] = Field(default_factory=list)


class ChatHistoryItem(AppBaseModel):
    role: str
    content: str


class ChatRequest(AppBaseModel):
    message: str
    history: list[ChatHistoryItem] = Field(default_factory=list)
    context: dict[str, Any] = Field(default_factory=dict)


class DatasetRequest(AppBaseModel):
    row_count: int = Field(ge=100, le=10000)
    organization_id: str
    dataset_name: str


class DatasetRowInput(AppBaseModel):
    product: str
    category: str
    price: float = Field(ge=0)
    stock: int = Field(ge=0)
    event: str = "Normal Day"
    sales: int = Field(ge=0)
    status: Literal["pending", "confirmed"] = "pending"


class DatasetAnalysisRequest(AppBaseModel):
    rows: list[DatasetRowInput] = Field(default_factory=list)


class ApiResponse(AppBaseModel):
    success: bool = True
    data: dict[str, Any]
