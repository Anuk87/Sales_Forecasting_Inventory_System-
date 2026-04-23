import React, { useMemo, useState } from 'react';
import { Package, ShoppingCart, Store, Users } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { useData } from '../contexts/DataContext';

export function AdminDashboard() {
  const { products, suppliers, orders, users, addShopOwner, addSupplier } = useData();
  const [tab, setTab] = useState<'suppliers' | 'owners' | 'orders'>('suppliers');
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [supplierForm, setSupplierForm] = useState({ name: '', contactDetails: '', email: '', password: '' });
  const [ownerForm, setOwnerForm] = useState({ name: '', email: '', password: '' });

  const shopOwners = useMemo(() => users.filter((item) => item.role === 'shop_owner'), [users]);
  const supplierUsers = useMemo(() => users.filter((item) => item.role === 'supplier'), [users]);

  const handleAddSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addSupplier(supplierForm);
      setSupplierForm({ name: '', contactDetails: '', email: '', password: '' });
      setMessage({ type: 'success', text: 'Supplier account created successfully.' });
    } catch (error) {
      setMessage({ type: 'danger', text: error instanceof Error ? error.message : 'Failed to create supplier.' });
    }
  };

  const handleAddOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addShopOwner(ownerForm);
      setOwnerForm({ name: '', email: '', password: '' });
      setMessage({ type: 'success', text: 'Shop owner account created successfully.' });
    } catch (error) {
      setMessage({ type: 'danger', text: error instanceof Error ? error.message : 'Failed to create shop owner.' });
    }
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="container page">
        <div className="page-header">
          <div>
            <h1 className="page-title">Admin dashboard</h1>
            <p className="page-subtitle">Manage suppliers, shop owners, products, and orders from one place.</p>
          </div>
        </div>

        {message && <div className={`alert ${message.type}`} style={{ marginBottom: 18 }}>{message.text}</div>}

        <section className="grid cols-4" style={{ marginBottom: 22 }}>
          <article className="card stat-card"><div><p className="stat-meta">Products</p><p className="stat-value">{products.length}</p></div><div className="stat-icon"><Package size={24} /></div></article>
          <article className="card stat-card"><div><p className="stat-meta">Suppliers</p><p className="stat-value">{suppliers.length}</p></div><div className="stat-icon"><Store size={24} /></div></article>
          <article className="card stat-card"><div><p className="stat-meta">Shop owners</p><p className="stat-value">{shopOwners.length}</p></div><div className="stat-icon"><Users size={24} /></div></article>
          <article className="card stat-card"><div><p className="stat-meta">Orders</p><p className="stat-value">{orders.length}</p></div><div className="stat-icon"><ShoppingCart size={24} /></div></article>
        </section>

        <section className="card pad stack">
          <div className="card-header">
            <div>
              <h2 className="card-title">System management</h2>
            </div>
            <div className="segmented">
              <button className={tab === 'suppliers' ? 'active' : ''} onClick={() => setTab('suppliers')}>Suppliers</button>
              <button className={tab === 'owners' ? 'active' : ''} onClick={() => setTab('owners')}>Shop owners</button>
              <button className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>Orders</button>
            </div>
          </div>

          {tab === 'suppliers' && (
            <div className="grid cols-2">
              <div className="card pad">
                <h3 className="card-title">Add supplier</h3>
                <p className="card-subtitle">Create a supplier user and connect contact details.</p>
                <form className="form-grid" style={{ marginTop: 18 }} onSubmit={handleAddSupplier}>
                  <div className="field"><label>Supplier name</label><input className="input" value={supplierForm.name} onChange={(e) => setSupplierForm({ ...supplierForm, name: e.target.value })} required /></div>
                  <div className="field"><label>Contact details</label><input className="input" value={supplierForm.contactDetails} onChange={(e) => setSupplierForm({ ...supplierForm, contactDetails: e.target.value })} required /></div>
                  <div className="field"><label>Email</label><input className="input" type="email" value={supplierForm.email} onChange={(e) => setSupplierForm({ ...supplierForm, email: e.target.value })} required /></div>
                  <div className="field"><label>Password</label><input className="input" type="password" value={supplierForm.password} onChange={(e) => setSupplierForm({ ...supplierForm, password: e.target.value })} required /></div>
                  <button className="button primary" type="submit">Create supplier</button>
                </form>
              </div>
              <div className="card pad">
                <h3 className="card-title">Current suppliers</h3>
                <div className="table-wrap" style={{ marginTop: 18 }}>
                  <table className="table">
                    <thead><tr><th>Name</th><th>Contact</th><th>Email</th></tr></thead>
                    <tbody>
                      {suppliers.map((supplier) => {
                        const supplierUser = supplierUsers.find((item) => item.id === supplier.userId);
                        return (
                          <tr key={supplier.id}>
                            <td>{supplier.name}</td>
                            <td>{supplier.contactDetails}</td>
                            <td>{supplierUser?.email ?? '—'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'owners' && (
            <div className="grid cols-2">
              <div className="card pad">
                <h3 className="card-title">Add shop owner</h3>
                <form className="form-grid" style={{ marginTop: 18 }} onSubmit={handleAddOwner}>
                  <div className="field"><label>Name</label><input className="input" value={ownerForm.name} onChange={(e) => setOwnerForm({ ...ownerForm, name: e.target.value })} required /></div>
                  <div className="field"><label>Email</label><input className="input" type="email" value={ownerForm.email} onChange={(e) => setOwnerForm({ ...ownerForm, email: e.target.value })} required /></div>
                  <div className="field"><label>Password</label><input className="input" type="password" value={ownerForm.password} onChange={(e) => setOwnerForm({ ...ownerForm, password: e.target.value })} required /></div>
                  <button className="button primary" type="submit">Create shop owner</button>
                </form>
              </div>
              <div className="card pad">
                <h3 className="card-title">Current shop owners</h3>
                <div className="table-wrap" style={{ marginTop: 18 }}>
                  <table className="table">
                    <thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead>
                    <tbody>
                      {shopOwners.map((owner) => (
                        <tr key={owner.id}><td>{owner.name}</td><td>{owner.email}</td><td><span className="badge info">Shop owner</span></td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Order ID</th><th>Shop owner</th><th>Supplier</th><th>Status</th><th>Total</th><th>Date</th></tr></thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>{order.id}</td>
                      <td>{order.shopOwnerName}</td>
                      <td>{order.supplierName}</td>
                      <td><span className={`badge ${order.status}`}>{order.status}</span></td>
                      <td>${Number(order.totalAmount || 0).toFixed(2)}</td>
                      <td>{order.orderDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
