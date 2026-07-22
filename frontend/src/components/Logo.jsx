import { Link } from 'react-router-dom';
import './Logo.css';

export default function Logo({ size = 'md' }) {
  return (
    <Link to="/" className={`ordni-logo ordni-logo-${size}`}>
      <span className="ordni-logo-main">
        Ordni <span className="ordni-logo-script">by</span>
      </span>
      <span className="ordni-logo-sub">Ridi Sidi</span>
    </Link>
  );
}
