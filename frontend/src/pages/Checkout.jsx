import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderApi, extractErrorMessage } from '../api/endpoints';
import './Checkout.css';

const emptyAddress = {
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
};

export default function Checkout() {
  const { items, subtotal, refresh } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    ...emptyAddress,
    fullName: user?.name || '',
    phone: user?.phone || '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  const shipping = subtotal >= 1999 ? 0 : 99;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + shipping + tax;

  const handleChange = (field) => (e) => setAddress((a) => ({ ...a, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setPlacing(true);
    try {
      const res = await orderApi.create({ shippingAddress: address, paymentMethod });
      await refresh();
      navigate(`/order/${res.data.order._id}`, { state: { justPlaced: true } });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container empty-cart">
        <h2>Nothing to checkout</h2>
        <p className="text-muted">Your cart is empty.</p>
      </div>
    );
  }

  return (
    <div className="container checkout-page">
      <h1>Checkout</h1>
      <div className="checkout-grid">
        <form className="checkout-form card" onSubmit={handleSubmit}>
          <h3>Shipping Address</h3>
          <div className="form-row">
            <div className="form-field">
              <label>Full Name</label>
              <input required value={address.fullName} onChange={handleChange('fullName')} />
            </div>
            <div className="form-field">
              <label>Phone</label>
              <input required value={address.phone} onChange={handleChange('phone')} />
            </div>
          </div>
          <div className="form-field">
            <label>Address Line 1</label>
            <input required value={address.line1} onChange={handleChange('line1')} />
          </div>
          <div className="form-field">
            <label>Address Line 2 (optional)</label>
            <input value={address.line2} onChange={handleChange('line2')} />
          </div>
          <div className="form-row">
            <div className="form-field">
              <label>City</label>
              <input required value={address.city} onChange={handleChange('city')} />
            </div>
            <div className="form-field">
              <label>State</label>
              <input required value={address.state} onChange={handleChange('state')} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-field">
              <label>Postal Code</label>
              <input required value={address.postalCode} onChange={handleChange('postalCode')} />
            </div>
            <div className="form-field">
              <label>Country</label>
              <input required value={address.country} onChange={handleChange('country')} />
            </div>
          </div>

          <h3>Payment Method</h3>
          <div className="payment-options">
            {[
              { value: 'cod', label: 'Cash on Delivery' },
              { value: 'card', label: 'Credit / Debit Card' },
              { value: 'upi', label: 'UPI' },
            ].map((opt) => (
              <label key={opt.value} className={`payment-option ${paymentMethod === opt.value ? 'active' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  value={opt.value}
                  checked={paymentMethod === opt.value}
                  onChange={() => setPaymentMethod(opt.value)}
                />
                {opt.label}
              </label>
            ))}
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <button type="submit" className="btn btn-primary btn-block" disabled={placing}>
            {placing ? 'Placing Order...' : `Place Order · ₹${total}`}
          </button>
        </form>

        <div className="checkout-summary card">
          <h3>Order Summary</h3>
          {items.map((item) => (
            <div className="checkout-summary-item" key={item._id}>
              <img src={item.image} alt={item.name} />
              <div>
                <span>{item.name}</span>
                <span className="text-muted">Size: {item.size} · Qty: {item.quantity}</span>
              </div>
              <span className="price">₹{item.price * item.quantity}</span>
            </div>
          ))}
          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{subtotal}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span>
          </div>
          <div className="summary-row">
            <span>Tax</span>
            <span>₹{tax}</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>₹{total}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
