import { Link } from 'react-router-dom';
import Logo from './Logo';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo size="sm" />
          <p className="text-muted">
            Handcrafted ethnic wear celebrating tradition with a modern touch — kurtas, sarees,
            suit sets and more, made for every occasion.
          </p>
        </div>
        <div className="footer-col">
          <h4>Shop</h4>
          <Link to="/shop?category=kurtas">Kurtas</Link>
          <Link to="/shop?category=sarees">Sarees</Link>
          <Link to="/shop?category=suit-sets">Suit Sets</Link>
          <Link to="/shop?category=dresses">Dresses</Link>
          <Link to="/shop?category=bottoms">Bottoms</Link>
        </div>
        <div className="footer-col">
          <h4>Help</h4>
          <Link to="/account/orders">Track Order</Link>
          <Link to="/account">My Account</Link>
          <Link to="/cart">Cart</Link>
        </div>
        <div className="footer-col">
          <h4>Get in touch</h4>
          <p className="text-muted">support@ordni.com</p>
          <p className="text-muted">+91 98765 43210</p>
          <p className="text-muted">Mon–Sat, 10am–7pm IST</p>
        </div>
      </div>
      <div className="footer-bottom container">
        <span>© {new Date().getFullYear()} Ordni by Ridi Sidi. All rights reserved.</span>
      </div>
    </footer>
  );
}
