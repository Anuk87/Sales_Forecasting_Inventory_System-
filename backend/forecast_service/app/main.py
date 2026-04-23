from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.forecast import router as forecast_router


app = FastAPI(
	title="Order Forecasting API",
	version="0.1.0",
	description="Forecast daily product demand and inventory recommendations.",
)

app.add_middleware(
	CORSMiddleware,
	allow_origins=[
		"http://localhost:5173",
		"http://127.0.0.1:5173",
	],
	allow_credentials=True,
	allow_methods=["*"],
	allow_headers=["*"],
)


@app.get("/health")
def health_check() -> dict[str, str]:
	return {"status": "ok"}


app.include_router(forecast_router, prefix="/api", tags=["forecast"])