from pathlib import Path
from typing import Annotated

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.schemas.forecast import ErrorResponse
from app.services.data_service import (
	get_product_metadata,
	load_sales_dataframe,
	prepare_product_series,
)
from app.services.inventory_service import calculate_inventory_metrics
from app.services.model_service import FORECAST_HORIZON_DAYS, build_chart_payload


router = APIRouter()
FORECAST_RESPONSES = {
	400: {"model": ErrorResponse, "description": "Invalid request payload or dataset schema"},
	404: {"model": ErrorResponse, "description": "Requested product was not found in the dataset"},
	500: {"model": ErrorResponse, "description": "Server-side dataset loading error"},
}


def resolve_default_dataset_path() -> Path:
	base = Path(__file__).resolve()
	candidates = [
		base.parents[3] / "stores_sales_forecasting.csv",  # local workspace layout
		base.parents[2] / "stores_sales_forecasting.csv",  # container layout (/app)
	]
	for candidate in candidates:
		if candidate.exists():
			return candidate
	return candidates[0]


DEFAULT_DATASET_PATH = resolve_default_dataset_path()


@router.post(
	"/forecast",
	responses=FORECAST_RESPONSES,
	summary="Generate product demand forecast",
	description=(
		"Upload a retail sales CSV and request a 7-day daily quantity forecast for a single Product ID. "
		"If no file is uploaded, the bundled sample dataset is used. The response includes chart-ready actual and forecast arrays, "
		"inventory recommendations, and a holdout evaluation comparing Gradient Boosting, Seasonal Naive, Holt-Winters, and LSTM."
	),
)
async def forecast(
	product_id: Annotated[str, Form(...)],
	current_stock: Annotated[int, Form(...)],
	lead_time: Annotated[int, Form(...)],
	file: Annotated[UploadFile | None, File()] = None,
) -> dict[str, object]:
	if current_stock < 0:
		raise HTTPException(status_code=400, detail="current_stock must be zero or greater")

	if lead_time <= 0:
		raise HTTPException(status_code=400, detail="lead_time must be greater than zero")

	if not product_id.strip():
		raise HTTPException(status_code=400, detail="product_id is required")

	try:
		dataframe = await load_sales_dataframe(file=file, fallback_path=DEFAULT_DATASET_PATH)
		product_metadata = get_product_metadata(dataframe=dataframe, product_id=product_id.strip())
		series = prepare_product_series(dataframe=dataframe, product_id=product_id.strip())
		chart_payload = build_chart_payload(series=series, horizon=FORECAST_HORIZON_DAYS)
		inventory = calculate_inventory_metrics(
			history=series,
			forecast=chart_payload["future_forecast"],
			current_stock=current_stock,
			lead_time=lead_time,
		)
	except FileNotFoundError as exc:
		raise HTTPException(status_code=500, detail=str(exc)) from exc
	except ValueError as exc:
		message = str(exc)
		status_code = 404 if "product_id" in message.lower() else 400
		raise HTTPException(status_code=status_code, detail=message) from exc

	return {
		"product_id": product_id.strip(),
		"product_name": product_metadata["product_name"],
		"category": product_metadata["category"],
		"sub_category": product_metadata["sub_category"],
		"data_source": file.filename if file is not None else "bundled_dataset",
		"dates": chart_payload["dates"],
		"actual": chart_payload["actual"],
		"forecast": chart_payload["forecast"],
		"baseline_forecast": chart_payload["baseline_forecast"],
		"holt_winters_forecast": chart_payload["holt_winters_chart"],
		"lstm_forecast": chart_payload["lstm_chart"],
		"future_holt_winters": chart_payload["future_holt_winters"],
		"future_lstm": chart_payload["future_lstm"],
		"reorder_point": inventory["reorder_point"],
		"safety_stock": inventory["safety_stock"],
		"recommended_order": inventory["recommended_order"],
		"model_used": chart_payload["model_used"],
		"forecast_horizon": FORECAST_HORIZON_DAYS,
		"evaluation": chart_payload["evaluation"],
	}