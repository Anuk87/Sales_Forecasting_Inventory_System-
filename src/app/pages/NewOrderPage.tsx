import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { Navbar } from '../components/Navbar';
import { useData } from '../contexts/DataContext';
import { OrderItem } from '../data/mockData';

export function NewOrderPage() {
  const navigate = useNavigate();
  const { suppliers, getProductsBySupplier, getSupplierPrice, addOrder } = useData();
  const [selectedSupplier, setSelectedSupplier] = useState('');
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableProducts = useMemo(
    () => (selectedSupplier ? getProductsBySupplier(selectedSupplier) : []),
    [selectedSupplier, suppliers.length]
  );

  const cart = useMemo(() => {
    return availableProducts
      .map((product) => {
        const quantity = Number(quantities[product.id] || 0);
        const price = getSupplierPrice(selectedSupplier, product.id);
        if (!quantity || quantity <= 0) return null;
        return {
          productId: product.id,
          productName: product.name,
          quantity,
          price,
        } as OrderItem;
      })
      .filter(Boolean) as OrderItem[];
  }, [availableProducts, quantities, selectedSupplier]);

  const total = cart.reduce((sum, item) => sum + item.quantity * item.price, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplier || cart.length === 0) {
      setMessage({ type: 'danger', text: 'Choose a supplier and add at least one quantity.' });
      return;
    }

    try {
      setIsSubmitting(true);
      await addOrder({ supplierId: selectedSupplier, items: cart.map(({ productId, quantity }) => ({ productId, quantity })) });
      setMessage({ type: 'success', text: 'Order placed successfully.' });
      setTimeout(() => navigate('/orders'), 400);
    } catch (error) {
      setMessage({ type: 'danger', text: error instanceof Error ? error.message : 'Failed to place order.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="container page">
        <div className="page-header">
          <div>
            <h1 className="page-title">Create new order</h1>
            <p className="page-subtitle">Select one supplier, enter quantities, and submit to the existing backend.</p>
          </div>
        </div>

        {message && <div className={`alert ${message.type}`} style={{ marginBottom: 18 }}>{message.text}</div>}

        <div className="grid cols-2">
          <form className="card pad stack" onSubmit={handleSubmit}>
            <div className="field">
              <label>Supplier</label>
              <select className="select" value={selectedSupplier} onChange={(e) => setSelectedSupplier(e.target.value)} required>
                <option value="">Select supplier</option>
                {suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
                ))}
              </select>
            </div>

            {selectedSupplier ? (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Product</th><th>Available supplier price</th><th>Quantity</th></tr></thead>
                  <tbody>
                    {availableProducts.map((product) => (
                      <tr key={product.id}>
                        <td>
                          <strong>{product.name}</strong>
                          <div className="helper-text">{product.category}</div>
                        </td>
                        <td>${getSupplierPrice(selectedSupplier, product.id).toFixed(2)}</td>
                        <td>
                          <input
                            className="input"
                            style={{ width: 110, minHeight: 40 }}
                            type="number"
                            min="0"
                            value={quantities[product.id] ?? ''}
                            onChange={(e) => setQuantities((prev) => ({ ...prev, [product.id]: e.target.value }))}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">Select a supplier to load available products.</div>
            )}

            <button className="button primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Placing order...' : 'Place order'}
            </button>
          </form>

          <aside className="card pad stack">
            <div>
              <h2 className="card-title">Order summary</h2>
              <p className="card-subtitle">Only products with quantity greater than zero appear here.</p>
            </div>
            {cart.length === 0 ? (
              <div className="empty-state">No items added yet.</div>
            ) : (
              cart.map((item) => (
                <div className="order-item" key={item.productId}>
                  <strong>{item.productName}</strong>
                  <div className="helper-text">{item.quantity} × ${item.price.toFixed(2)}</div>
                  <div style={{ marginTop: 8, fontWeight: 700 }}>${(item.quantity * item.price).toFixed(2)}</div>
                </div>
              ))
            )}
            <div className="order-total"><span>Total</span><span>${total.toFixed(2)}</span></div>
          </aside>
        </div>
      </main>
    </div>
  );
}
