import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { useData } from '../contexts/DataContext';

export function ProductsPage() {
  const { products, updateProduct, getLowStockProducts } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [draftStock, setDraftStock] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string>('');

  const lowStockIds = useMemo(() => new Set(getLowStockProducts().map((item) => item.id)), [products]);
  const filteredProducts = useMemo(
    () => products.filter((product) => `${product.name} ${product.category}`.toLowerCase().includes(searchTerm.toLowerCase())),
    [products, searchTerm]
  );

  const handleSave = async (productId: string, currentStock: number) => {
    const value = draftStock[productId];
    const nextStock = value === undefined || value === '' ? currentStock : Number(value);
    if (Number.isNaN(nextStock) || nextStock < 0) return;
    await updateProduct(productId, { stockQuantity: nextStock });
    setMessage('Stock updated successfully.');
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="container page">
        <div className="page-header">
          <div>
            <h1 className="page-title">Products</h1>
            <p className="page-subtitle">Search inventory, check stock status, and edit quantities inline.</p>
          </div>
          <div style={{ position: 'relative', minWidth: 280 }}>
            <Search size={16} style={{ position: 'absolute', top: 15, left: 14, color: '#60708a' }} />
            <input className="input" style={{ paddingLeft: 40 }} placeholder="Search by name or category" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
        </div>

        {message && <div className="alert success" style={{ marginBottom: 16 }}>{message}</div>}

        <section className="card pad">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Product</th><th>Category</th><th>Price</th><th>Current stock</th><th>Reorder level</th><th>Status</th><th>Update stock</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const isLow = lowStockIds.has(product.id);
                  return (
                    <tr key={product.id} className={isLow ? 'low' : ''}>
                      <td><strong>{product.name}</strong></td>
                      <td>{product.category}</td>
                      <td>${product.price.toFixed(2)}</td>
                      <td>{product.stockQuantity}</td>
                      <td>{product.reorderLevel}</td>
                      <td><span className={`badge ${isLow ? 'warning' : 'success'}`}>{isLow ? 'Low stock' : 'In stock'}</span></td>
                      <td>
                        <div className="inline-actions">
                          <input
                            className="input"
                            style={{ width: 110, minHeight: 40 }}
                            type="number"
                            min="0"
                            value={draftStock[product.id] ?? product.stockQuantity}
                            onChange={(e) => setDraftStock((prev) => ({ ...prev, [product.id]: e.target.value }))}
                          />
                          <button className="button primary" onClick={() => handleSave(product.id, product.stockQuantity)}>Save</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
