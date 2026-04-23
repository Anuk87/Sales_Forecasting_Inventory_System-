import React, { useMemo, useState } from 'react';
import { Boxes, Package, Truck, Wallet } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';

export function SupplierDashboard() {
  const { user } = useAuth();
  const { suppliers, orders, users, getProductsBySupplier, addProductBySupplier, updateOrderStatus } = useData();
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [form, setForm] = useState({ name: '', category: '', price: '', stockQuantity: '', reorderLevel: '', supplierPrice: '' });

  const supplierRecord = useMemo(() => {
    const myUser = users.find((item) => item.id === user?.id);
    if (!myUser) return suppliers.find((supplier) => supplier.userId === user?.id) ?? null;
    return suppliers.find((supplier) => supplier.userId === myUser.id) ?? null;
  }, [suppliers, users, user]);

  const supplierProducts = supplierRecord ? getProductsBySupplier(supplierRecord.id) : [];
  const supplierOrders = supplierRecord ? orders.filter((order) => order.supplierId === supplierRecord.id) : [];

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierRecord) return;
    try {
      await addProductBySupplier(supplierRecord.id, {
        name: form.name,
        category: form.category,
        price: Number(form.price),
        stockQuantity: Number(form.stockQuantity),
        reorderLevel: Number(form.reorderLevel),
        supplierPrice: Number(form.supplierPrice),
      });
      setForm({ name: '', category: '', price: '', stockQuantity: '', reorderLevel: '', supplierPrice: '' });
      setMessage({ type: 'success', text: 'Product added successfully.' });
    } catch (error) {
      setMessage({ type: 'danger', text: error instanceof Error ? error.message : 'Could not add product.' });
    }
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="container page">
        <div className="page-header">
          <div>
            <h1 className="page-title">Supplier dashboard</h1>
            <p className="page-subtitle">Manage your catalogue and move orders through each delivery stage.</p>
          </div>
        </div>

        {message && <div className={`alert ${message.type}`} style={{ marginBottom: 18 }}>{message.text}</div>}

        <section className="grid cols-4" style={{ marginBottom: 22 }}>
          <article className="card stat-card"><div><p className="stat-meta">Assigned supplier</p><p className="stat-value" style={{ fontSize: '1.2rem' }}>{supplierRecord?.name ?? 'Not linked'}</p></div><div className="stat-icon"><Wallet size={24} /></div></article>
          <article className="card stat-card"><div><p className="stat-meta">Products</p><p className="stat-value">{supplierProducts.length}</p></div><div className="stat-icon"><Package size={24} /></div></article>
          <article className="card stat-card"><div><p className="stat-meta">Orders</p><p className="stat-value">{supplierOrders.length}</p></div><div className="stat-icon"><Boxes size={24} /></div></article>
          <article className="card stat-card"><div><p className="stat-meta">Delivered</p><p className="stat-value">{supplierOrders.filter((order) => order.status === 'delivered').length}</p></div><div className="stat-icon"><Truck size={24} /></div></article>
        </section>

        <section className="grid cols-2">
          <div className="card pad">
            <h2 className="card-title">Add catalogue product</h2>
            <p className="card-subtitle">This uses the existing supplier product endpoint.</p>
            <form className="form-grid cols-2" style={{ marginTop: 18 }} onSubmit={handleAddProduct}>
              <div className="field"><label>Name</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
              <div className="field"><label>Category</label><input className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required /></div>
              <div className="field"><label>Retail price</label><input className="input" type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /></div>
              <div className="field"><label>Supplier price</label><input className="input" type="number" min="0" step="0.01" value={form.supplierPrice} onChange={(e) => setForm({ ...form, supplierPrice: e.target.value })} required /></div>
              <div className="field"><label>Stock quantity</label><input className="input" type="number" min="0" value={form.stockQuantity} onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })} required /></div>
              <div className="field"><label>Reorder level</label><input className="input" type="number" min="0" value={form.reorderLevel} onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })} required /></div>
              <div style={{ gridColumn: '1 / -1' }}><button className="button primary" type="submit">Add product</button></div>
            </form>
          </div>

          <div className="card pad">
            <h2 className="card-title">My products</h2>
            <div className="table-wrap" style={{ marginTop: 18 }}>
              <table className="table">
                <thead><tr><th>Name</th><th>Category</th><th>Retail price</th><th>Stock</th></tr></thead>
                <tbody>
                  {supplierProducts.map((product) => (
                    <tr key={product.id}><td>{product.name}</td><td>{product.category}</td><td>${product.price.toFixed(2)}</td><td>{product.stockQuantity}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="card pad" style={{ marginTop: 22 }}>
          <div className="card-header">
            <div>
              <h2 className="card-title">Incoming orders</h2>
              <p className="card-subtitle">Update order status as items move from pending to delivered.</p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Order</th><th>Shop owner</th><th>Date</th><th>Total</th><th>Status</th><th>Update</th></tr></thead>
              <tbody>
                {supplierOrders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>{order.shopOwnerName}</td>
                    <td>{order.orderDate}</td>
                    <td>${order.totalAmount.toFixed(2)}</td>
                    <td><span className={`badge ${order.status}`}>{order.status}</span></td>
                    <td>
                      <select className="select" value={order.status} onChange={async (e) => updateOrderStatus(order.id, e.target.value as any)}>
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
