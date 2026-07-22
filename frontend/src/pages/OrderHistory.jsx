import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderApi, extractErrorMessage } from '../api/endpoints';
import Loader from '../components/Loader';
import './Account.css';
import './OrderHistory.css';

const statusColors = {
  pending: 'badge-gold',
  confirmed: 'badge-pink',
  shipped: 'badge-pink',
  delivered: 'badge-gold',
  cancelled: 'badge-pink',
};

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    orderApi
      .mine()
      .then((res) => setOrders(res.data.orders))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container account-page">
      <h1>My Orders</h1>
      <div className="account-tabs">
        <Link to="/account">Profile</Link>
        <Link to="/account/orders" className="active">My Orders</Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <Loader />
      ) : orders.length === 0 ? (
        <p className="text-muted">You haven't placed any orders yet. <Link to="/shop">Start shopping</Link></p>
      ) : (
        <div className="order-list">
          {orders.map((order) => (
            <Link to={`/order/${order._id}`} key={order._id} className="order-list-item card">
              <div>
                <strong>Order #{order._id.slice(-8).toUpperCase()}</strong>
                <p className="text-muted">{new Date(order.createdAt).toLocaleDateString()} · {order.items.length} item(s)</p>
              </div>
              <span className={`badge ${statusColors[order.status] || 'badge-gold'}`}>{order.status}</span>
              <span className="price">₹{order.totalPrice}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
