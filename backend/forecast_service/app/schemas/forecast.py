from typing import Any

from pydantic import BaseModel


class ErrorResponse(BaseModel):
    detail: str


class ForecastResponse(BaseModel):
    product_id: str
    product_name: str
    category: str
    sub_category: str
    data_source: str
    dates: list[str]
    actual: list[Any]
    forecast: list[Any]
    baseline_forecast: list[Any]
    holt_winters_forecast: list[Any]
    lstm_forecast: list[Any]
    future_holt_winters: list[Any]
    future_lstm: list[Any]
    reorder_point: int
    safety_stock: int
    recommended_order: int
    model_used: str
    forecast_horizon: int
    evaluation: dict[str, Any]