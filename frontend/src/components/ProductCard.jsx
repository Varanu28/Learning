import { Link } from 'react-router-dom';
import StarRating from './StarRating';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const discount = product.mrp > product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;

  return (
    <Link to={`/product/${product.slug}`} className="product-card">
      <div className="product-card-image">
        <img src={product.images?.[0]} alt={product.name} loading="lazy" />
        {product.isNewArrival && <span className="badge badge-gold product-card-tag">New</span>}
        {discount > 0 && (
          <span className="badge badge-pink product-card-discount">{discount}% OFF</span>
        )}
      </div>
      <div className="product-card-body">
        <h3 className="product-card-name">{product.name}</h3>
        {product.rating > 0 && <StarRating rating={product.rating} numReviews={product.numReviews} />}
        <div className="product-card-price">
          <span className="price">₹{product.price}</span>
          {product.mrp > product.price && <span className="price-strike">₹{product.mrp}</span>}
        </div>
      </div>
    </Link>
  );
}
