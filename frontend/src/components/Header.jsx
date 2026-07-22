import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './Header.css';

const NAV_LINKS = [
  { label: 'New Arrivals', to: '/shop?newArrival=true' },
  { label: 'Kurtas', to: '/shop?category=kurtas' },
  { label: 'Sarees', to: '/shop?category=sarees' },
  { label: 'Suit Sets', to: '/shop?category=suit-sets' },
  { label: 'Dresses', to: '/shop?category=dresses' },
  { label: 'Bottoms', to: '/shop?category=bottoms' },
];

export default function Header() {
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/shop${query ? `?search=${encodeURIComponent(query)}` : ''}`);
    setMenuOpen(false);
  };

  return (
    <header className="site-header">
      <div className="announce-bar">Free shipping on orders above ₹1,999 — Use code ORDNI10 for 10% off</div>
      <div className="container header-top">
        <button
          className="mobile-menu-btn"
          aria-label="Toggle menu"
          onClick={() => setMenuOpen((v) => !v)}
        >
          ☰
        </button>
        <Logo />
        <form className="header-search" onSubmit={handleSearch}>
          <input
            type="search"
            placeholder="Search for kurtas, sarees, suits..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" aria-label="Search">⌕</button>
        </form>
        <div className="header-actions">
          {isAuthenticated ? (
            <div className="account-menu">
              <button className="account-btn">Hi, {user?.name?.split(' ')[0]}</button>
              <div className="account-dropdown">
                <Link to="/account">My Account</Link>
                <Link to="/account/orders">My Orders</Link>
                {isAdmin && <Link to="/admin">Admin Dashboard</Link>}
                <button onClick={logout}>Logout</button>
              </div>
            </div>
          ) : (
            <Link to="/login" className="header-icon-link">Login</Link>
          )}
          <Link to="/cart" className="header-icon-link cart-link">
            Cart
            {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
          </Link>
        </div>
      </div>
      <nav className={`main-nav ${menuOpen ? 'open' : ''}`}>
        <div className="container nav-inner">
          {NAV_LINKS.map((link) => (
            <Link key={link.label} to={link.to} onClick={() => setMenuOpen(false)}>
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
