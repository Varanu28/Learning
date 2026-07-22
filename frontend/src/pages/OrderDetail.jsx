import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { orderApi, extractErrorMessage } from '../api/endpoints';
import Loader from '../components/Loader';
import './OrderDetail.css';

export default function OrderDetail() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    orderApi
      .byId(id)
      .then((res) => setOrder(res.data.order))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader />;
  if (error) return <div className="container"><div className="alert alert-error">{error}</div></div>;
  if (!order) return null;

  return (
    <div className="container order-detail-page">
      {location.state?.justPlaced && (
        <div className="alert alert-success">Your order has been placed successfully!</div>
      )}
      <h1>Order #{order._id.slice(-8).toUpperCase()}</h1>
      <p className="text-muted">Placed on {new Date(order.createdAt).toLocaleString()}</p>
      <span className="badge badge-gold" style={{ marginTop: 10, display: 'inline-block' }}>
        {order.status}
      </span>

      <div className="order-detail-grid">
        <div className="card order-items-card">
          <h3>Items</h3>
          {order.items.map((item, idx) => (
            <div className="order-item-row" key={idx}>
              <img src={item.image} alt={item.name} />
              <div>
                <span>{item.name}</span>
                <span className="text-muted">Size: {item.size} · Qty: {item.quantity}</span>
              </div>
              <span className="price">₹{item.price * item.quantity}</span>
            </div>
          ))}
        </div>

        <div className="card order-side-card">
          <h3>Shipping Address</h3>
          <p>{order.shippingAddress.fullName}</p>
          <p className="text-muted">{order.shippingAddress.phone}</p>
          <p className="text-muted">
            {order.shippingAddress.line1}, {order.shippingAddress.line2 && `${order.shippingAddress.line2}, `}
            {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
          </p>

          <h3 style={{ marginTop: 20 }}>Payment</h3>
          <p className="text-muted">Method: {order.paymentMethod.toUpperCase()}</p>
          <p className="text-muted">{order.isPaid ? 'Paid' : 'Pending'}</p>

          <div className="summary-row" style={{ marginTop: 20 }}>
            <span>Subtotal</span>
            <span>₹{order.itemsPrice}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>{order.shippingPrice === 0 ? 'Free' : `₹${order.shippingPrice}`}</span>
          </div>
          <div className="summary-row">
            <span>Tax</span>
            <span>₹{order.taxPrice}</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>₹{order.totalPrice}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
