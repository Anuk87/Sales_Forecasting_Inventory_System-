from __future__ import annotations

from io import BytesIO
from pathlib import Path

import pandas as pd
from fastapi import UploadFile

ORDER_DATE_COLUMN = "Order Date"
PRODUCT_ID_COLUMN = "Product ID"
QUANTITY_COLUMN = "Quantity"
REQUIRED_COLUMNS = {ORDER_DATE_COLUMN, PRODUCT_ID_COLUMN, QUANTITY_COLUMN}


async def load_sales_dataframe(
    file: UploadFile | None,
    fallback_path: Path,
) -> pd.DataFrame:
    if file is not None:
        file_bytes = await file.read()
        if not file_bytes:
            raise ValueError("Uploaded file is empty")
        dataframe = read_tabular_file(file_bytes=file_bytes, filename=file.filename)
    else:
        if not fallback_path.exists():
            raise FileNotFoundError(f"Dataset not found at {fallback_path}")
        dataframe = read_tabular_file(file_path=fallback_path)

    validate_dataframe(dataframe)
    return dataframe


def read_tabular_file(
    file_bytes: bytes | None = None,
    filename: str | None = None,
    file_path: Path | None = None,
) -> pd.DataFrame:
    resolved_name = filename or (file_path.name if file_path is not None else "")
    suffix = Path(resolved_name).suffix.lower()

    if suffix in {".xlsx", ".xls"}:
        return read_excel_with_fallback(file_bytes=file_bytes, file_path=file_path)

    if suffix and suffix not in {".csv", ".txt"}:
        raise ValueError("Unsupported file type. Upload a CSV or Excel file.")

    source = file_bytes if file_bytes is not None else file_path
    if source is None:
        raise ValueError("No file source was provided")

    return read_csv_with_fallback(source)


def read_csv_with_fallback(source: bytes | Path) -> pd.DataFrame:
    encodings = ["utf-8", "utf-8-sig", "latin1", "cp1252"]
    last_error: Exception | None = None

    for encoding in encodings:
        try:
            if isinstance(source, bytes):
                return pd.read_csv(BytesIO(source), encoding=encoding)
            return pd.read_csv(source, encoding=encoding)
        except UnicodeDecodeError as exc:
            last_error = exc

    raise ValueError("CSV file encoding is not supported") from last_error


def read_excel_with_fallback(file_bytes: bytes | None = None, file_path: Path | None = None) -> pd.DataFrame:
    excel_source = BytesIO(file_bytes) if file_bytes is not None else file_path
    if excel_source is None:
        raise ValueError("No Excel source was provided")

    try:
        return pd.read_excel(excel_source)
    except Exception as exc:  # pandas raises multiple parser exceptions here
        raise ValueError("Excel file could not be read") from exc


def list_product_ids(dataframe: pd.DataFrame) -> list[str]:
    validate_dataframe(dataframe)
    products = dataframe[PRODUCT_ID_COLUMN].dropna().astype(str).str.strip()
    return sorted(product for product in products.unique().tolist() if product)


def get_product_metadata(dataframe: pd.DataFrame, product_id: str) -> dict[str, str | None]:
    validate_dataframe(dataframe)
    filtered = dataframe.loc[dataframe[PRODUCT_ID_COLUMN].astype(str).str.strip() == product_id]
    if filtered.empty:
        return {
            "product_id": product_id,
            "product_name": None,
            "category": None,
            "sub_category": None,
        }

    first_row = filtered.iloc[0]
    return {
        "product_id": product_id,
        "product_name": str(first_row.get("Product Name", "")).strip() or None,
        "category": str(first_row.get("Category", "")).strip() or None,
        "sub_category": str(first_row.get("Sub-Category", "")).strip() or None,
    }


def validate_dataframe(dataframe: pd.DataFrame) -> None:
    missing_columns = REQUIRED_COLUMNS.difference(dataframe.columns)
    if missing_columns:
        missing = ", ".join(sorted(missing_columns))
        raise ValueError(f"Missing required columns: {missing}")


def prepare_product_series(dataframe: pd.DataFrame, product_id: str) -> pd.Series:
    working = dataframe.copy()
    working[ORDER_DATE_COLUMN] = pd.to_datetime(
        working[ORDER_DATE_COLUMN],
        format="%m/%d/%Y",
        errors="coerce",
    )

    if working[ORDER_DATE_COLUMN].isna().any():
        raise ValueError("Order Date contains invalid values")

    working[QUANTITY_COLUMN] = pd.to_numeric(working[QUANTITY_COLUMN], errors="coerce")
    if working[QUANTITY_COLUMN].isna().any():
        raise ValueError("Quantity contains invalid values")

    filtered = working.loc[
        working[PRODUCT_ID_COLUMN] == product_id,
        [ORDER_DATE_COLUMN, QUANTITY_COLUMN],
    ]
    if filtered.empty:
        raise ValueError(f"No records found for product_id '{product_id}'")

    grouped = (
        filtered.groupby(ORDER_DATE_COLUMN, as_index=True)[QUANTITY_COLUMN]
        .sum()
        .sort_index()
    )

    full_index = pd.date_range(start=grouped.index.min(), end=grouped.index.max(), freq="D")
    series = grouped.reindex(full_index, fill_value=0.0).astype(float)
    series.index.name = ORDER_DATE_COLUMN
    series.name = QUANTITY_COLUMN

    if len(series) < 7:
        raise ValueError("Not enough history to build a 7-day forecast for this product")

    return series