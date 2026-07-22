import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { categoryApi, productApi, extractErrorMessage } from '../api/endpoints';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import './Shop.css';

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState({ products: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'newest';
  const size = searchParams.get('size') || '';
  const newArrival = searchParams.get('newArrival') || '';
  const page = Number(searchParams.get('page') || 1);
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  useEffect(() => {
    categoryApi.list().then((res) => setCategories(res.data.categories));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    productApi
      .list({ category, search, sort, size, newArrival, page, minPrice, maxPrice, limit: 12 })
      .then((res) => setData(res.data))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [category, search, sort, size, newArrival, page, minPrice, maxPrice]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  };

  const goToPage = (p) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', p);
    setSearchParams(next);
  };

  return (
    <div className="container shop-page">
      <aside className="shop-filters">
        <h4>Category</h4>
        <ul className="filter-list">
          <li>
            <button className={!category ? 'active' : ''} onClick={() => updateParam('category', '')}>
              All
            </button>
          </li>
          {categories.map((c) => (
            <li key={c._id}>
              <button
                className={category === c.slug ? 'active' : ''}
                onClick={() => updateParam('category', c.slug)}
              >
                {c.name}
              </button>
            </li>
          ))}
        </ul>

        <h4>Size</h4>
        <div className="size-filter">
          {SIZES.map((s) => (
            <button
              key={s}
              className={size === s ? 'active' : ''}
              onClick={() => updateParam('size', size === s ? '' : s)}
            >
              {s}
            </button>
          ))}
        </div>

        <h4>Price</h4>
        <div className="price-filter">
          <input
            type="number"
            placeholder="Min"
            defaultValue={minPrice}
            onBlur={(e) => updateParam('minPrice', e.target.value)}
          />
          <span>–</span>
          <input
            type="number"
            placeholder="Max"
            defaultValue={maxPrice}
            onBlur={(e) => updateParam('maxPrice', e.target.value)}
          />
        </div>

        <label className="new-arrival-toggle">
          <input
            type="checkbox"
            checked={newArrival === 'true'}
            onChange={(e) => updateParam('newArrival', e.target.checked ? 'true' : '')}
          />
          New Arrivals only
        </label>
      </aside>

      <main className="shop-results">
        <div className="shop-toolbar">
          <span className="text-muted">{data.total} products{search && ` for "${search}"`}</span>
          <select value={sort} onChange={(e) => updateParam('sort', e.target.value)}>
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <Loader />
        ) : data.products.length === 0 ? (
          <p className="text-muted" style={{ padding: '40px 0' }}>
            No products found. Try adjusting your filters.
          </p>
        ) : (
          <>
            <div className="product-grid shop-grid">
              {data.products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
            {data.pages > 1 && (
              <div className="pagination">
                {Array.from({ length: data.pages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    className={p === data.page ? 'active' : ''}
                    onClick={() => goToPage(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
