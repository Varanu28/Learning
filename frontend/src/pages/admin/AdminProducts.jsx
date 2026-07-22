import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productApi, extractErrorMessage } from '../../api/endpoints';
import Loader from '../../components/Loader';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    productApi
      .list({ limit: 48 })
      .then((res) => setProducts(res.data.products))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await productApi.remove(id);
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="admin-toolbar">
        <h1>Products</h1>
        <Link to="/admin/products/new" className="btn btn-primary">+ New Product</Link>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <Loader />
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th></th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id}>
                <td><img src={p.images?.[0]} alt={p.name} /></td>
                <td>{p.name}</td>
                <td>{p.category?.name}</td>
                <td>₹{p.price}</td>
                <td>{p.totalStock ?? p.variants.reduce((s, v) => s + v.stock, 0)}</td>
                <td>
                  <div className="admin-actions">
                    <Link to={`/admin/products/${p._id}/edit`}>Edit</Link>
                    <button className="danger" onClick={() => handleDelete(p._id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
