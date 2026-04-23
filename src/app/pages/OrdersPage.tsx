import React from 'react';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';

export function OrdersPage() {
  const { user } = useAuth();
  const { orders } = useData();
  const myOrders = orders.filter((order) => order.shopOwnerId === user?.id);

  return (
    <div className="app-shell">
      <Navbar />
      <main className="container page">
        <div className="page-header">
          <div>
            <h1 className="page-title">Orders</h1>
            <p className="page-subtitle">Full order history for the signed-in shop owner.</p>
          </div>
        </div>

        <section className="card pad">
          {myOrders.length === 0 ? (
            <div className="empty-state">No orders found yet.</div>
          ) : (
            <div className="stack">
              {myOrders.map((order) => (
                <article key={order.id} className="card pad" style={{ boxShadow: 'none' }}>
                  <div className="card-header">
                    <div>
                      <h2 className="card-title">{order.supplierName}</h2>
                      <p className="card-subtitle">Order ID: {order.id} • {order.orderDate}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span className={`badge ${order.status}`}>{order.status}</span>
                      <div style={{ marginTop: 8, fontWeight: 800 }}>${order.totalAmount.toFixed(2)}</div>
                    </div>
                  </div>

                  <div className="table-wrap">
                    <table className="table" style={{ minWidth: 560 }}>
                      <thead><tr><th>Product</th><th>Quantity</th><th>Unit price</th><th>Subtotal</th></tr></thead>
                      <tbody>
                        {order.items.map((item) => (
                          <tr key={`${order.id}-${item.productId}`}>
                            <td>{item.productName}</td>
                            <td>{item.quantity}</td>
                            <td>${item.price.toFixed(2)}</td>
                            <td>${(item.quantity * item.price).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
