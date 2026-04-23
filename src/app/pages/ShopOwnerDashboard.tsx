import React from 'react';
import { Link } from 'react-router';
import { AlertTriangle, DollarSign, Package, ShoppingCart, Upload } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';

export function ShopOwnerDashboard() {
  const { products, orders, getLowStockProducts } = useData();
  const { user } = useAuth();

  const lowStockProducts = getLowStockProducts();
  const myOrders = orders.filter((order) => order.shopOwnerId === user?.id);
  const stockValue = products.reduce((sum, product) => sum + product.price * product.stockQuantity, 0);

  const quickLinks = [
    { to: '/products', title: 'View products', text: 'Review inventory and update stock quantities.', icon: Package },
    { to: '/orders/new', title: 'Create order', text: 'Order products from your suppliers.', icon: ShoppingCart },
    { to: '/orders', title: 'Track orders', text: 'See status updates and full order history.', icon: AlertTriangle },
    { to: '/upload-files', title: 'Prediction / Analyze', text: 'Upload Excel sheets or export inventory data.', icon: Upload },
  ];

  return (
    <div className="app-shell">
      <Navbar />
      <main className="container page">
        <div className="page-header">
          <div>
            <h1 className="page-title">Shop owner dashboard</h1>
            <p className="page-subtitle">Keep inventory moving, monitor low stock, and place orders quickly.</p>
          </div>
        </div>

        {lowStockProducts.length > 0 && (
          <div className="alert danger" style={{ marginBottom: 18 }}>
            You currently have {lowStockProducts.length} product(s) at or below reorder level.
          </div>
        )}

        <section className="grid cols-4" style={{ marginBottom: 22 }}>
          <article className="card stat-card"><div><p className="stat-meta">Products</p><p className="stat-value">{products.length}</p></div><div className="stat-icon"><Package size={24} /></div></article>
          <article className="card stat-card"><div><p className="stat-meta">Low stock items</p><p className="stat-value">{lowStockProducts.length}</p></div><div className="stat-icon"><AlertTriangle size={24} /></div></article>
          <article className="card stat-card"><div><p className="stat-meta">My orders</p><p className="stat-value">{myOrders.length}</p></div><div className="stat-icon"><ShoppingCart size={24} /></div></article>
          <article className="card stat-card"><div><p className="stat-meta">Stock value</p><p className="stat-value">${stockValue.toFixed(0)}</p></div><div className="stat-icon"><DollarSign size={24} /></div></article>
        </section>

        <section className="quick-links">
          {quickLinks.map(({ to, title, text, icon: Icon }) => (
            <Link key={to} to={to} className="card quick-link">
              <div className="stat-icon"><Icon size={24} /></div>
              <h3>{title}</h3>
              <p>{text}</p>
            </Link>
          ))}
        </section>

        <section className="grid cols-2" style={{ marginTop: 22 }}>
          <div className="card pad">
            <h2 className="card-title">Low stock list</h2>
            <div className="kpi-list" style={{ marginTop: 12 }}>
              {lowStockProducts.length === 0 ? (
                <div className="empty-state">Everything is above reorder level.</div>
              ) : (
                lowStockProducts.slice(0, 6).map((product) => (
                  <div key={product.id} className="kpi-row">
                    <div>
                      <strong>{product.name}</strong>
                      <div className="helper-text">{product.category}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <strong>{product.stockQuantity}</strong>
                      <div className="helper-text">reorder at {product.reorderLevel}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="card pad">
            <h2 className="card-title">Recent orders</h2>
            <div className="kpi-list" style={{ marginTop: 12 }}>
              {myOrders.length === 0 ? (
                <div className="empty-state">You have not placed any orders yet.</div>
              ) : (
                myOrders.slice(0, 6).map((order) => (
                  <div key={order.id} className="kpi-row">
                    <div>
                      <strong>{order.supplierName}</strong>
                      <div className="helper-text">{order.orderDate}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span className={`badge ${order.status}`}>{order.status}</span>
                      <div className="helper-text">${order.totalAmount.toFixed(2)}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
