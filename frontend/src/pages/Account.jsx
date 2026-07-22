import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authApi, extractErrorMessage } from '../api/endpoints';
import './Account.css';

const emptyAddress = {
  label: 'Home',
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: false,
};

export default function Account() {
  const { user, refreshUser, logout } = useAuth();
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [address, setAddress] = useState(emptyAddress);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await authApi.updateMe(profile);
      await refreshUser();
      setMessage('Profile updated successfully');
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await authApi.addAddress(address);
      await refreshUser();
      setAddress(emptyAddress);
      setMessage('Address added successfully');
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await authApi.deleteAddress(id);
      await refreshUser();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="container account-page">
      <h1>My Account</h1>
      <div className="account-tabs">
        <Link to="/account" className="active">Profile</Link>
        <Link to="/account/orders">My Orders</Link>
        <button onClick={logout} className="logout-link">Logout</button>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="account-grid">
        <form className="card account-section" onSubmit={handleProfileSave}>
          <h3>Profile Details</h3>
          <div className="form-field">
            <label>Name</label>
            <input value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} />
          </div>
          <div className="form-field">
            <label>Phone</label>
            <input value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} />
          </div>
          <div className="form-field">
            <label>Email</label>
            <input value={user?.email} disabled />
          </div>
          <button type="submit" className="btn btn-primary">Save Changes</button>
        </form>

        <div className="card account-section">
          <h3>Saved Addresses</h3>
          {user?.addresses?.length ? (
            <div className="address-list">
              {user.addresses.map((a) => (
                <div key={a._id} className="address-item">
                  <div>
                    <strong>{a.label}</strong> {a.isDefault && <span className="badge badge-gold">Default</span>}
                    <p>{a.fullName}, {a.phone}</p>
                    <p className="text-muted">{a.line1}, {a.line2 && `${a.line2}, `}{a.city}, {a.state} {a.postalCode}</p>
                  </div>
                  <button className="btn btn-outline" onClick={() => handleDeleteAddress(a._id)}>Remove</button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted">No saved addresses yet.</p>
          )}

          <form onSubmit={handleAddAddress} className="add-address-form">
            <h4>Add New Address</h4>
            <div className="form-row">
              <div className="form-field">
                <label>Full Name</label>
                <input required value={address.fullName} onChange={(e) => setAddress((a) => ({ ...a, fullName: e.target.value }))} />
              </div>
              <div className="form-field">
                <label>Phone</label>
                <input required value={address.phone} onChange={(e) => setAddress((a) => ({ ...a, phone: e.target.value }))} />
              </div>
            </div>
            <div className="form-field">
              <label>Address Line 1</label>
              <input required value={address.line1} onChange={(e) => setAddress((a) => ({ ...a, line1: e.target.value }))} />
            </div>
            <div className="form-row">
              <div className="form-field">
                <label>City</label>
                <input required value={address.city} onChange={(e) => setAddress((a) => ({ ...a, city: e.target.value }))} />
              </div>
              <div className="form-field">
                <label>State</label>
                <input required value={address.state} onChange={(e) => setAddress((a) => ({ ...a, state: e.target.value }))} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-field">
                <label>Postal Code</label>
                <input required value={address.postalCode} onChange={(e) => setAddress((a) => ({ ...a, postalCode: e.target.value }))} />
              </div>
              <div className="form-field">
                <label>Set as Default</label>
                <select
                  value={address.isDefault ? 'yes' : 'no'}
                  onChange={(e) => setAddress((a) => ({ ...a, isDefault: e.target.value === 'yes' }))}
                >
                  <option value="no">No</option>
                  <option value="yes">Yes</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-outline">Add Address</button>
          </form>
        </div>
      </div>
    </div>
  );
}
