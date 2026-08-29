import { useEffect, useState } from 'react';
import { api } from '../services/api';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/')
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <Loader label="Loading your orders..." />;
  }

  if (orders.length === 0) {
    return (
      <div className="container">
        <EmptyState
          icon="📦"
          title="No orders yet"
          message="Your order history will show up here."
          actionLabel="Start Shopping"
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <div className="container orders-page">
      <h1 className="page-title">My Orders</h1>

      <div className="orders-list">
        {orders.map((order) => (
          <div key={order.id} className="order-card">

            {/* Order header */}
            <div className="order-card-head">
              <div>
                <strong>{order.order_id}</strong>
                <span className="order-date">
                  {' · '}
                  {new Date(order.created_at).toLocaleDateString()}
                </span>
              </div>

              <div className="order-amount">
                ₹{Number(order.total).toLocaleString('en-IN')}
              </div>
            </div>

            {/* Products */}
            <div className="order-items-preview">
              {order.items.map((item) => (
                <div key={item.id} className="order-item-mini">
                  <img
                    src={item.product_image}
                    alt={item.product_name}
                  />

                  <span>
                    {item.product_name} × {item.quantity}
                  </span>
                </div>
              ))}
            </div>

            {/* Only Order Placed */}
            <div className="order-placed-status">
              <span className="order-placed-icon">✓</span>
              <span>Order Placed</span>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}