import { useEffect, useMemo, useState } from 'react';
import Papa from 'papaparse';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import './forecast-demand.css';

const API_URL = 'http://localhost:5000/api/forecast';

const initialForm = {
  productId: 'FUR-BO-10001798',
  currentStock: '50',
  leadTime: '7',
};

const initialUploadInsights = {
  rowCount: 0,
  previewRows: [],
  products: [],
  sourceLabel: 'Upload a CSV or Excel file to browse products from that file.',
};

const modelPlanItems = [
  'Dataset fields used: Order Date, Product ID, Quantity',
  'Forecast scope: per product, daily quantity, next 7 days',
  'Main model: Gradient Boosting Regressor',
  'Baseline: Seasonal naive forecast',
  'Additional models: Holt-Winters Exponential Smoothing, LSTM neural network',
  'Features: lag_1, lag_7, lag_14, rolling means, rolling std, calendar signals',
];

function formatValue(value: any) {
  if (value === null || value === undefined) return '--';
  if (typeof value === 'number' && value > 0 && value < 0.1) return '<0.1';
  return Number(value).toFixed(2).replace(/\.00$/, '');
}

function summarizeDemand(chartData: any[], result: any) {
  const recentActualValues = chartData.map((item) => item.actual).filter((value) => typeof value === 'number');
  const nonZeroDays = recentActualValues.filter((value) => value > 0).length;
  const sparseDemand = recentActualValues.length > 0 && nonZeroDays / recentActualValues.length < 0.2;
  const averageFutureForecast = result
    ? result.forecast.slice(-result.forecast_horizon).reduce((total: number, value: number | null) => total + (value ?? 0), 0) / result.forecast_horizon
    : null;

  let demandPatternLabel = '--';
  if (result) demandPatternLabel = sparseDemand ? 'Sparse' : 'Active';

  return {
    sparseDemand,
    averageFutureForecast,
    demandPatternLabel,
  };
}

function extractProductOptions(rows: any[]) {
  const catalog = new Map();

  rows.forEach((row) => {
    const productId = String(row['Product ID'] ?? '').trim();
    if (!productId || catalog.has(productId)) return;

    const category = String(row.Category ?? '').trim();
    const subCategory = String(row['Sub-Category'] ?? '').trim();
    const productName = String(row['Product Name'] ?? '').trim();
    const detailParts = [category, subCategory].filter(Boolean);
    const detailLabel = detailParts.length > 0 ? detailParts.join(' / ') : 'Uncategorized';

    catalog.set(productId, {
      id: productId,
      label: productName ? `${productName} (${detailLabel})` : `${productId} (${detailLabel})`,
      productName: productName || productId,
      category: category || '--',
      subCategory: subCategory || '--',
    });
  });

  return [...catalog.values()].sort((left: any, right: any) => left.label.localeCompare(right.label)).slice(0, 150);
}

async function parseUploadPreview(selectedFile: File) {
  const suffix = selectedFile.name.split('.').pop()?.toLowerCase();

  if (suffix === 'csv' || suffix === 'txt') {
    return new Promise<any>((resolve, reject) => {
      Papa.parse(selectedFile, {
        header: true,
        skipEmptyLines: true,
        complete: ({ data }) => {
          resolve({
            rowCount: data.length,
            previewRows: data.slice(0, 5),
            products: extractProductOptions(data),
            sourceLabel: `${selectedFile.name} uploaded`,
          });
        },
        error: () => reject(new Error('Could not read the uploaded CSV preview.')),
      });
    });
  }

  if (suffix === 'xlsx' || suffix === 'xls') {
    const { read, utils } = await import('xlsx');
    const buffer = await selectedFile.arrayBuffer();
    const workbook = read(buffer, { type: 'array' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = utils.sheet_to_json(sheet, { defval: '' });

    return {
      rowCount: data.length,
      previewRows: data.slice(0, 5),
      products: extractProductOptions(data),
      sourceLabel: `${selectedFile.name} uploaded`,
    };
  }

  throw new Error('Unsupported file type. Upload a CSV or Excel file.');
}

function UploadPreview({ file, uploadInsights }: any) {
  return (
    <section className="preview-panel">
      <div className="preview-header">
        <strong>Uploaded dataset preview</strong>
        <span>{file ? `${uploadInsights.rowCount} rows parsed` : uploadInsights.sourceLabel}</span>
      </div>
      {uploadInsights.previewRows.length > 0 ? (
        <div className="preview-table-wrap">
          <table className="preview-table">
            <thead>
              <tr>
                <th>Order Date</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Product ID</th>
                <th>Quantity</th>
              </tr>
            </thead>
            <tbody>
              {uploadInsights.previewRows.map((row: any, index: number) => (
                <tr key={`${row['Order ID'] ?? 'row'}-${index}`}>
                  <td>{row['Order Date']}</td>
                  <td>{row['Product Name']}</td>
                  <td>{row.Category} / {row['Sub-Category']}</td>
                  <td>{row['Product ID']}</td>
                  <td>{row.Quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="helper-text">Upload a CSV or Excel file to analyze product demand from that file.</p>
      )}
    </section>
  );
}

function MetricsOverview({ result, demandSummary }: any) {
  return (
    <div className="metrics-grid">
      <article className="panel metric-card accent-card">
        <p className="eyebrow">Recommended Order</p>
        <strong>{result ? result.recommended_order : '--'}</strong>
        <span>Units to order now</span>
      </article>
      <article className="panel metric-card">
        <p className="eyebrow">Reorder Point</p>
        <strong>{result ? result.reorder_point : '--'}</strong>
        <span>Lead-time demand + safety stock</span>
      </article>
      <article className="panel metric-card">
        <p className="eyebrow">Safety Stock</p>
        <strong>{result ? result.safety_stock : '--'}</strong>
        <span>Buffer stock for demand volatility</span>
      </article>
      <article className="panel metric-card">
        <p className="eyebrow">Avg Forecast</p>
        <strong>{result ? formatValue(demandSummary.averageFutureForecast) : '--'}</strong>
        <span>Average daily demand for the next 7 days</span>
      </article>
    </div>
  );
}

function ForecastChartPanel({ chartData, result }: any) {
  return (
    <section className="panel chart-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Actual vs Forecast</p>
          <h2>Prediction output</h2>
        </div>
        <p className="helper-text">Recent demand history plus the next 7 forecast days.</p>
      </div>
      {result ? (
        <div className="chart-frame">
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(48, 66, 58, 0.15)" />
              <XAxis dataKey="date" tick={{ fill: '#355347', fontSize: 12 }} minTickGap={24} />
              <YAxis tick={{ fill: '#355347', fontSize: 12 }} />
              <Tooltip formatter={(value) => formatValue(value)} />
              <Legend />
              <Line type="monotone" dataKey="actual" stroke="#1f6f5f" strokeWidth={3} dot={false} name="Actual" />
              <Line type="monotone" dataKey="forecast" stroke="#f28f3b" strokeWidth={3} dot={false} name="Gradient Boosting" />
              <Line type="monotone" dataKey="baseline" stroke="#b05279" strokeWidth={2} dot={false} strokeDasharray="5 5" name="Seasonal Naive" />
              {result.holt_winters_forecast?.some((v: any) => v !== null) ? (
                <Line type="monotone" dataKey="holt_winters" stroke="#f59e0b" strokeWidth={2} dot={false} strokeDasharray="4 4" name="Holt-Winters" />
              ) : null}
              {result.lstm_forecast?.some((v: any) => v !== null) ? (
                <Line type="monotone" dataKey="lstm" stroke="#8b5cf6" strokeWidth={2} dot={false} strokeDasharray="4 4" name="LSTM" />
              ) : null}
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="empty-state">Upload sales history and run a forecast to see the prediction output.</div>
      )}
    </section>
  );
}

function ModelPerformancePanel({ result }: any) {
  return (
    <section className="panel compact-performance-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Model Performance</p>
          <h2>Plan vs implemented models</h2>
        </div>
        <p className="helper-text">Compact view of the model comparison shipped from the backend.</p>
      </div>

      <div className="performance-grid">
        <article className="comparison-card compact-card">
          <h3>Gradient Boosting</h3>
          <p>MAE: {result ? formatValue(result.evaluation.metrics.gradient_boosting.mae) : '--'}</p>
          <p>RMSE: {result ? formatValue(result.evaluation.metrics.gradient_boosting.rmse) : '--'}</p>
        </article>
        <article className="comparison-card compact-card">
          <h3>Seasonal Naive</h3>
          <p>MAE: {result ? formatValue(result.evaluation.metrics.seasonal_naive.mae) : '--'}</p>
          <p>RMSE: {result ? formatValue(result.evaluation.metrics.seasonal_naive.rmse) : '--'}</p>
        </article>
        <article className="comparison-card compact-card">
          <h3>Holt-Winters</h3>
          <p>MAE: {result?.evaluation?.metrics?.holt_winters ? formatValue(result.evaluation.metrics.holt_winters.mae) : '--'}</p>
          <p>RMSE: {result?.evaluation?.metrics?.holt_winters ? formatValue(result.evaluation.metrics.holt_winters.rmse) : '--'}</p>
        </article>
        <article className="comparison-card compact-card">
          <h3>LSTM</h3>
          <p>MAE: {result?.evaluation?.metrics?.lstm ? formatValue(result.evaluation.metrics.lstm.mae) : 'n/a'}</p>
          <p>RMSE: {result?.evaluation?.metrics?.lstm ? formatValue(result.evaluation.metrics.lstm.rmse) : 'n/a'}</p>
        </article>
        <article className="comparison-card compact-card">
          <h3>Selected Winner</h3>
          <p>{result ? result.evaluation.winner ?? 'n/a' : '--'}</p>
          <p>Current forecast model: {result ? result.model_used : '--'}</p>
        </article>
      </div>

      <div className="plan-list">
        {modelPlanItems.map((item) => (
          <span key={item} className="plan-pill">{item}</span>
        ))}
      </div>
    </section>
  );
}

export function ForecastDemandSection() {
  const [form, setForm] = useState(initialForm);
  const [file, setFile] = useState<File | null>(null);
  const [uploadInsights, setUploadInsights] = useState<any>(initialUploadInsights);
  const [uploadError, setUploadError] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    if (uploadInsights.products.length === 0) return;
    if (!uploadInsights.products.some((product: any) => product.id === form.productId)) {
      setForm((current) => ({ ...current, productId: uploadInsights.products[0].id }));
    }
  }, [uploadInsights.products, form.productId]);

  const demandSummary = useMemo(() => {
    const chartData = result
      ? result.dates.map((date: string, index: number) => ({
          date,
          actual: result.actual[index],
          forecast: result.forecast[index],
          baseline: result.baseline_forecast[index],
          holt_winters: result.holt_winters_forecast?.[index] ?? null,
          lstm: result.lstm_forecast?.[index] ?? null,
        }))
      : [];

    return summarizeDemand(chartData, result);
  }, [result]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0] ?? null;
    setFile(selectedFile);
    setUploadError('');
    setUploadInsights(initialUploadInsights);

    if (!selectedFile) return;

    try {
      const preview = await parseUploadPreview(selectedFile);
      setUploadInsights(preview);
      if (preview.products.length > 0) {
        setForm((current) => ({ ...current, productId: preview.products[0].id }));
      }
    } catch (parseError: any) {
      setUploadError(parseError.message);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    const payload = new FormData();
    payload.append('product_id', form.productId);
    payload.append('current_stock', form.currentStock);
    payload.append('lead_time', form.leadTime);
    if (file) payload.append('file', file);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        body: payload,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || data.message || 'Forecast request failed');
      }

      setResult(data);
    } catch (requestError: any) {
      setResult(null);
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const chartData = result
    ? result.dates.map((date: string, index: number) => ({
        date,
        actual: result.actual[index],
        forecast: result.forecast[index],
        baseline: result.baseline_forecast[index],
        holt_winters: result.holt_winters_forecast?.[index] ?? null,
        lstm: result.lstm_forecast?.[index] ?? null,
      }))
    : [];

  return (
    <section className="forecast-demand-shell">
      <div className="panel section-hero compact-hero">
        <div>
          <p className="eyebrow">Signal Prediction</p>
          <h1>Upload sales history and generate signal prediction</h1>
          <p className="hero-copy">
            Upload historical sales data, select a product, and generate a 7-day demand forecast with inventory recommendations.
          </p>
        </div>
      </div>

      <section className="workspace-grid prediction-grid">
        <form className="panel form-panel" onSubmit={handleSubmit}>
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Upload and Analyze</p>
              <h2>Prediction inputs</h2>
            </div>
            <p className="helper-text">Use the uploaded file to populate the dropdown with readable products.</p>
          </div>

          <label className="field">
            <span>Sales file</span>
            <input aria-label="Sales file" type="file" accept=".csv,.xlsx,.xls" onChange={handleFileChange} />
          </label>

          <label className="field">
            <span>Product</span>
            {uploadInsights.products.length > 0 ? (
              <select name="productId" value={form.productId} onChange={handleChange} required>
                {uploadInsights.products.map((product: any) => (
                  <option key={product.id} value={product.id}>
                    {product.label}
                  </option>
                ))}
              </select>
            ) : (
              <input name="productId" value={form.productId} onChange={handleChange} placeholder="Enter Product ID" required />
            )}
          </label>

          {uploadInsights.products.length > 0 ? (
            <p className="helper-text">Readable product options are coming from the uploaded file, not from any fixed CSV location on the server.</p>
          ) : (
            <p className="helper-text">Upload a file first if you want the readable dropdown list of products.</p>
          )}

          <div className="field-row">
            <label className="field">
              <span>Current Stock</span>
              <input type="number" min="0" name="currentStock" value={form.currentStock} onChange={handleChange} required />
            </label>

            <label className="field">
              <span>Lead Time</span>
              <input type="number" min="1" name="leadTime" value={form.leadTime} onChange={handleChange} required />
            </label>
          </div>

          <button className="submit-button" type="submit" disabled={loading}>
            {loading ? 'Generating forecast...' : 'Analyze prediction'}
          </button>

          {loading ? <p className="status-banner">Calling the forecasting module and comparing the built models...</p> : null}
          {error ? <p className="error-banner">{error}</p> : null}
          {uploadError ? <p className="error-banner">{uploadError}</p> : null}

          <div className="api-note">
            <strong>Plan alignment</strong>
            <p>Per-product daily forecasting, 7-day horizon, Gradient Boosting plus seasonal naive baseline, inventory recommendation output.</p>
          </div>

          <UploadPreview file={file} uploadInsights={uploadInsights} />
        </form>

        <section className="results-column">
          <MetricsOverview result={result} demandSummary={demandSummary} />
          <ModelPerformancePanel result={result} />
          <ForecastChartPanel chartData={chartData} result={result} />
        </section>
      </section>
    </section>
  );
}