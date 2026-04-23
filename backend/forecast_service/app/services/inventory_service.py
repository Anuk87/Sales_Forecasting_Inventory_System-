from __future__ import annotations

import math

import pandas as pd


def calculate_inventory_metrics(
    history: pd.Series,
    forecast: list[float],
    current_stock: int,
    lead_time: int,
) -> dict[str, int]:
    if not forecast:
        raise ValueError("Forecast values are required to calculate inventory metrics")

    average_daily_demand = sum(forecast) / len(forecast)
    demand_during_lead_time = average_daily_demand * lead_time

    recent_history = history.tail(max(lead_time * 2, 30))
    demand_std = float(recent_history.std(ddof=0)) if len(recent_history) > 1 else 0.0
    safety_stock = math.ceil(max(0.0, demand_std * math.sqrt(lead_time)))
    reorder_point = math.ceil(max(0.0, demand_during_lead_time + safety_stock))
    recommended_order = max(0, reorder_point - current_stock)

    return {
        "safety_stock": safety_stock,
        "reorder_point": reorder_point,
        "recommended_order": recommended_order,
    }