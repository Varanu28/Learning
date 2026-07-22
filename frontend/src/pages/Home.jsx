import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { categoryApi, productApi, extractErrorMessage } from '../api/endpoints';
import ProductCard from '../components/ProductCard';
import CategoryTile from '../components/CategoryTile';
import Loader from '../components/Loader';
import './Home.css';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [catRes, featRes, newRes] = await Promise.all([
          categoryApi.list(),
          productApi.list({ featured: 'true', limit: 8 }),
          productApi.list({ newArrival: 'true', limit: 8 }),
        ]);
        setCategories(catRes.data.categories);
        setFeatured(featRes.data.products);
        setNewArrivals(newRes.data.products);
      } catch (err) {
        setError(extractErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Loader label="Loading Ordni..." />;

  return (
    <div className="home-page">
      <section className="hero">
        <div className="container hero-inner">
          <p className="hero-eyebrow">The Ordni by Ridi Sidi Collection</p>
          <h1>
            Ethnic Wear, <span className="script-accent">Woven with Grace</span>
          </h1>
          <p className="hero-copy">
            Kurtas, sarees and suit sets crafted for the modern woman — rooted in tradition,
            styled for today.
          </p>
          <div className="hero-actions">
            <Link to="/shop" className="btn btn-primary">Shop the Collection</Link>
            <Link to="/shop?newArrival=true" className="btn btn-outline">New Arrivals</Link>
          </div>
        </div>
      </section>

      {error && <div className="container"><div className="alert alert-error">{error}</div></div>}

      <section className="section">
        <div className="container">
          <h2 className="section-title">Shop by Category</h2>
          <div className="divider-flourish">✦</div>
          <div className="category-grid">
            {categories.map((cat) => (
              <CategoryTile key={cat._id} category={cat} />
            ))}
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="section" style={{ background: '#fff' }}>
          <div className="container">
            <h2 className="section-title">Featured Picks</h2>
            <p className="section-subtitle">Handpicked styles our customers love</p>
            <div className="product-grid">
              {featured.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {newArrivals.length > 0 && (
        <section className="section">
          <div className="container">
            <h2 className="section-title">New Arrivals</h2>
            <p className="section-subtitle">Fresh off the loom, just for you</p>
            <div className="product-grid">
              {newArrivals.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: 32 }}>
              <Link to="/shop" className="btn btn-gold">View All Products</Link>
            </div>
          </div>
        </section>
      )}

      <section className="promo-strip">
        <div className="container promo-strip-inner">
          <div>
            <h3>Free Shipping</h3>
            <p className="text-muted">On all orders above ₹1,999</p>
          </div>
          <div>
            <h3>Easy Returns</h3>
            <p className="text-muted">7-day hassle-free return policy</p>
          </div>
          <div>
            <h3>Authentic Craft</h3>
            <p className="text-muted">Handpicked fabrics & finishing</p>
          </div>
        </div>
      </section>
    </div>
  );
}
