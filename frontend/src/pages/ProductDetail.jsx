import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productApi, extractErrorMessage } from '../api/endpoints';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import './ProductDetail.css';

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    setActiveImage(0);
    setSize('');
    setColor('');
    setQuantity(1);
    setNotice('');

    productApi
      .bySlug(slug)
      .then((res) => {
        setProduct(res.data.product);
        setColor(res.data.product.colors?.[0] || '');
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));

    productApi.related(slug).then((res) => setRelated(res.data.products)).catch(() => {});
  }, [slug]);

  if (loading) return <Loader />;
  if (error) return <div className="container"><div className="alert alert-error">{error}</div></div>;
  if (!product) return null;

  const selectedVariant = product.variants.find((v) => v.size === size);
  const maxQty = selectedVariant ? Math.min(selectedVariant.stock, 10) : 10;
  const discount = product.mrp > product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;

  const handleAddToCart = async () => {
    setNotice('');
    if (!size) {
      setNotice('Please select a size.');
      return;
    }
    const res = await addItem(product, { size, color, quantity });
    if (res.success) {
      setNotice('Added to cart!');
    } else {
      setNotice(res.message);
    }
  };

  const handleBuyNow = async () => {
    if (!size) {
      setNotice('Please select a size.');
      return;
    }
    const res = await addItem(product, { size, color, quantity });
    if (res.success) {
      navigate('/cart');
    } else {
      setNotice(res.message);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewMsg('');
    try {
      await productApi.review(product._id, reviewForm);
      setReviewMsg('Thank you for your review!');
      const refreshed = await productApi.bySlug(slug);
      setProduct(refreshed.data.product);
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) {
      setReviewMsg(extractErrorMessage(err));
    }
  };

  return (
    <div className="container product-detail">
      <div className="pd-grid">
        <div className="pd-gallery">
          <div className="pd-main-image">
            <img src={product.images[activeImage]} alt={product.name} />
          </div>
          {product.images.length > 1 && (
            <div className="pd-thumbs">
              {product.images.map((img, idx) => (
                <button
                  key={img}
                  className={idx === activeImage ? 'active' : ''}
                  onClick={() => setActiveImage(idx)}
                >
                  <img src={img} alt={`${product.name} ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pd-info">
          <p className="text-muted" style={{ textTransform: 'uppercase', fontSize: '0.8rem' }}>
            {product.category?.name}
          </p>
          <h1>{product.name}</h1>
          {product.rating > 0 && <StarRating rating={product.rating} numReviews={product.numReviews} />}

          <div className="pd-price">
            <span className="price" style={{ fontSize: '1.6rem' }}>₹{product.price}</span>
            {discount > 0 && (
              <>
                <span className="price-strike">₹{product.mrp}</span>
                <span className="price-discount">{discount}% off</span>
              </>
            )}
          </div>

          <p className="pd-description">{product.description}</p>

          <div className="pd-meta">
            {product.fabric && <span><strong>Fabric:</strong> {product.fabric}</span>}
            {product.work && <span><strong>Work:</strong> {product.work}</span>}
          </div>

          {product.colors?.length > 0 && (
            <div className="pd-option-group">
              <span className="pd-option-label">Color</span>
              <div className="pd-swatches">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    className={color === c ? 'active' : ''}
                    onClick={() => setColor(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="pd-option-group">
            <span className="pd-option-label">Size</span>
            <div className="pd-sizes">
              {product.variants.map((v) => (
                <button
                  key={v.size}
                  disabled={v.stock === 0}
                  className={size === v.size ? 'active' : ''}
                  onClick={() => {
                    setSize(v.size);
                    setQuantity(1);
                  }}
                >
                  {v.size}
                </button>
              ))}
            </div>
            {selectedVariant && selectedVariant.stock <= 5 && selectedVariant.stock > 0 && (
              <span className="pd-stock-warning">Only {selectedVariant.stock} left!</span>
            )}
          </div>

          <div className="pd-option-group">
            <span className="pd-option-label">Quantity</span>
            <div className="pd-qty">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))}>−</button>
              <span>{quantity}</span>
              <button onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}>+</button>
            </div>
          </div>

          {notice && <p className={notice.includes('Added') ? 'alert alert-success' : 'alert alert-error'}>{notice}</p>}

          <div className="pd-actions">
            <button className="btn btn-outline btn-block" onClick={handleAddToCart}>Add to Cart</button>
            <button className="btn btn-primary btn-block" onClick={handleBuyNow}>Buy Now</button>
          </div>
        </div>
      </div>

      <section className="pd-reviews">
        <h2>Customer Reviews</h2>
        {product.reviews.length === 0 && <p className="text-muted">No reviews yet. Be the first to review!</p>}
        <div className="review-list">
          {product.reviews.map((r) => (
            <div key={r._id} className="review-item">
              <div className="review-item-head">
                <strong>{r.name}</strong>
                <StarRating rating={r.rating} />
              </div>
              {r.comment && <p>{r.comment}</p>}
            </div>
          ))}
        </div>

        {isAuthenticated ? (
          <form className="review-form" onSubmit={handleReviewSubmit}>
            <h4>Write a review</h4>
            <div className="form-field">
              <label>Rating</label>
              <select
                value={reviewForm.rating}
                onChange={(e) => setReviewForm((f) => ({ ...f, rating: Number(e.target.value) }))}
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Comment</label>
              <textarea
                rows={3}
                value={reviewForm.comment}
                onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
              />
            </div>
            {reviewMsg && (
              <p className={reviewMsg.startsWith('Thank') ? 'alert alert-success' : 'alert alert-error'}>
                {reviewMsg}
              </p>
            )}
            <button type="submit" className="btn btn-primary">Submit Review</button>
          </form>
        ) : (
          <p className="text-muted">Please log in to write a review.</p>
        )}
      </section>

      {related.length > 0 && (
        <section className="section">
          <h2 className="section-title">You May Also Like</h2>
          <div className="divider-flourish">✦</div>
          <div className="product-grid">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
