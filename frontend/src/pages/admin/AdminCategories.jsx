import { useEffect, useState } from 'react';
import { categoryApi, extractErrorMessage } from '../../api/endpoints';
import Loader from '../../components/Loader';

const emptyForm = { name: '', description: '', image: '', featured: false };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    categoryApi.list().then((res) => setCategories(res.data.categories)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await categoryApi.create(form);
      setForm(emptyForm);
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await categoryApi.remove(id);
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div>
      <h1>Categories</h1>
      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <Loader />
      ) : (
        <table className="admin-table" style={{ marginBottom: 28 }}>
          <thead>
            <tr>
              <th></th>
              <th>Name</th>
              <th>Slug</th>
              <th>Featured</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c._id}>
                <td><img src={c.image} alt={c.name} /></td>
                <td>{c.name}</td>
                <td>{c.slug}</td>
                <td>{c.featured ? 'Yes' : 'No'}</td>
                <td>
                  <div className="admin-actions">
                    <button className="danger" onClick={() => handleDelete(c._id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <form className="card" style={{ padding: 24, maxWidth: 480 }} onSubmit={handleCreate}>
        <h3>Add Category</h3>
        <div className="form-field">
          <label>Name</label>
          <input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
        </div>
        <div className="form-field">
          <label>Description</label>
          <input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
        </div>
        <div className="form-field">
          <label>Image URL</label>
          <input value={form.image} onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))} />
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
          />
          Featured on homepage
        </label>
        <button type="submit" className="btn btn-primary">Add Category</button>
      </form>
    </div>
  );
}
