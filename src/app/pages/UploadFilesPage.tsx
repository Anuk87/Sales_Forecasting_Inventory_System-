

import React, { useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import { Download, Upload } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { ForecastDemandSection } from '../components/ForecastDemandSection';




export function UploadFilesPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const { products, orders, updateProduct } = useData();
  const [message, setMessage] = useState<{ type: 'success' | 'danger' | 'warning'; text: string } | null>(null);
  const myOrders = orders.filter((order) => order.shopOwnerId === user?.id);

  const forecastInputRef = useRef<HTMLInputElement>(null);
  const [forecastFile, setForecastFile] = useState<File | null>(null);
  const [forecastLoading, setForecastLoading] = useState(false);
  const [forecastResult, setForecastResult] = useState<any>(null);
  const [forecastForm, setForecastForm] = useState({
    productId: '',
    currentStock: 50,
    leadTime: 7,
  });


  const handleDownloadData = () => {
    try {
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(products.map((product) => ({
        'Product ID': product.id,
        'Product Name': product.name,
        Category: product.category,
        Price: product.price,
        'Stock Quantity': product.stockQuantity,
        'Reorder Level': product.reorderLevel,
      }))), 'Products');
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(myOrders.map((order) => ({
        'Order ID': order.id,
        Supplier: order.supplierName,
        Status: order.status,
        Date: order.orderDate,
        Total: order.totalAmount,
      }))), 'Orders');
      XLSX.writeFile(wb, `inventory_export_${new Date().toISOString().slice(0, 10)}.xlsx`);
      setMessage({ type: 'success', text: 'Excel export downloaded successfully.' });
    } catch {
      setMessage({ type: 'danger', text: 'Could not generate the Excel export.' });
    }
  };


  const handleTemplateDownload = () => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([
      { 'Product ID': 'prod-1', 'Product Name': 'Example product', 'Stock Quantity': 10 },
      { 'Product ID': 'prod-2', 'Product Name': 'Another product', 'Stock Quantity': 24 },
    ]), 'Template');
    XLSX.writeFile(wb, 'inventory_upload_template.xlsx');
  };



  const handleForecastDatasetUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setForecastFile(file);
    setMessage({ type: 'success', text: `Forecast dataset selected: ${file.name}` });
  };



  const runForecast = async () => {
    try {
      if (!forecastFile) {
        setMessage({ type: 'danger', text: 'Please upload a forecast dataset first.' });
        return;
      }

      const formData = new FormData();
      formData.append('file', forecastFile);
      formData.append('productId', forecastForm.productId);
      formData.append('currentStock', String(forecastForm.currentStock));
      formData.append('leadTime', String(forecastForm.leadTime));

      setForecastLoading(true);

      const response = await fetch('http://localhost:5000/api/forecast', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Forecast request failed');
      }

      setForecastResult(data);
      setMessage({ type: 'success', text: 'Forecast generated successfully.' });
    } catch (error: any) {
      setMessage({ type: 'danger', text: error.message || 'Forecast request failed.' });
    } finally {
      setForecastLoading(false);
    }
  };




  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const workbook = XLSX.read(new Uint8Array(e.target?.result as ArrayBuffer), { type: 'array' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet) as any[];
        let updateCount = 0;

        for (const row of rows) {
          const productId = row['Product ID'] || row.product_id || row.id;
          const productName = row['Product Name'] || row.product_name || row.name;
          const stockQuantity = row['Stock Quantity'] ?? row.stock_quantity ?? row.stock;
          const product = products.find((item) => item.id === productId || item.name === productName);
          if (product && stockQuantity !== undefined) {
            await updateProduct(product.id, { stockQuantity: Number(stockQuantity) });
            updateCount += 1;
          }
        }

        setMessage({
          type: updateCount > 0 ? 'success' : 'danger',
          text: updateCount > 0 ? `Updated ${updateCount} product(s) from the uploaded file.` : 'No matching products were updated.',
        });
      } catch {
        setMessage({ type: 'danger', text: 'Could not process the file. Please use the sample template.' });
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsArrayBuffer(file);
  };


  return (
    <div className="app-shell">
      <Navbar />
      <main className="container page">
        <div className="page-header">
          <div>
            <h1 className="page-title">Upload, Export, and Prediction</h1>
            <p className="page-subtitle">Update stock from Excel, download reports, and run demand forecasting from uploaded sales history.</p>
          </div>
        </div>

        {message && <div className={`alert ${message.type}`} style={{ marginBottom: 18 }}>{message.text}</div>}

        <div className="grid cols-2" style={{ marginBottom: 18 }}>
          <section className="card pad stack">
            <div>
              <h2 className="card-title">Download template</h2>
              <p className="card-subtitle">Supported columns: Product ID or Product Name, plus Stock Quantity.</p>
            </div>
            <div className="alert">Please download the CSV file template required for use.</div>
            <input ref={fileInputRef} type="file" accept=".xlsx,.xls" onChange={handleFileUpload} style={{ display: 'none' }} />
            <div className="inline-actions">
              <button className="button" onClick={handleTemplateDownload}><Download size={16} />Download template</button>
            </div>
          </section>

          <section className="card pad stack">
            <div>
              <h2 className="card-title">Download report</h2>
              <p className="card-subtitle">Create a workbook containing your current products and orders.</p>
            </div>
            <div className="grid cols-3">
              <div className="card pad"><strong>{products.length}</strong><div className="helper-text">Products</div></div>
              <div className="card pad"><strong>{myOrders.length}</strong><div className="helper-text">Orders</div></div>
              <div className="card pad"><strong>{myOrders.reduce((sum, order) => sum + order.items.length, 0)}</strong><div className="helper-text">Order items</div></div>
            </div>
            <button className="button primary" onClick={handleDownloadData}><Download size={16} />Download Excel report</button>
          </section>
        </div>

        <section className="card pad stack">

        </section>

        <ForecastDemandSection />
      </main>
    </div>
  );
}

