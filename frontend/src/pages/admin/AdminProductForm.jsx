import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { categoryApi, productApi, extractErrorMessage } from '../../api/endpoints';
import Loader from '../../components/Loader';

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

const emptyForm = {
  name: '',
  description: '',
  category: '',
  price: '',
  mrp: '',
  images: '',
  colors: '',
  fabric: '',
  work: '',
  tags: '',
  isFeatured: false,
  isNewArrival: false,
};

export default function AdminProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [variants, setVariants] = useState(SIZES.map((size) => ({ size, stock: 0 })));
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    categoryApi.list().then((res) => setCategories(res.data.categories));
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      try {
        const res = await productApi.byId(id);
        const product = res.data.product;
        setForm({
          name: product.name,
          description: product.description,
          category: product.category?._id || '',
          price: product.price,
          mrp: product.mrp,
          images: product.images.join(', '),
          colors: product.colors.join(', '),
          fabric: product.fabric,
          work: product.work,
          tags: product.tags.join(', '),
          isFeatured: product.isFeatured,
          isNewArrival: product.isNewArrival,
        });
        setVariants(
          SIZES.map((size) => {
            const existing = product.variants.find((v) => v.size === size);
            return { size, stock: existing ? existing.stock : 0 };
          })
        );
      } catch (err) {
        setError(extractErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, [id, isEdit]);

  const handleVariantChange = (size, stock) => {
    setVariants((vs) => vs.map((v) => (v.size === size ? { ...v, stock: Number(stock) } : v)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    const payload = {
      name: form.name,
      description: form.description,
      category: form.category,
      price: Number(form.price),
      mrp: Number(form.mrp),
      images: form.images.split(',').map((s) => s.trim()).filter(Boolean),
      colors: form.colors.split(',').map((s) => s.trim()).filter(Boolean),
      fabric: form.fabric,
      work: form.work,
      tags: form.tags.split(',').map((s) => s.trim()).filter(Boolean),
      isFeatured: form.isFeatured,
      isNewArrival: form.isNewArrival,
      variants: variants.filter((v) => v.stock >= 0),
    };
    try {
      if (isEdit) {
        await productApi.update(id, payload);
      } else {
        await productApi.create(payload);
      }
      navigate('/admin/products');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <h1>{isEdit ? 'Edit Product' : 'New Product'}</h1>
      <form className="card" style={{ padding: 28, maxWidth: 720 }} onSubmit={handleSubmit}>
        <div className="form-field">
          <label>Name</label>
          <input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
        </div>
        <div className="form-field">
          <label>Description</label>
          <textarea
            rows={4}
            required
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
        </div>
        <div className="form-row">
          <div className="form-field">
            <label>Category</label>
            <select
              required
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label>Fabric</label>
            <input value={form.fabric} onChange={(e) => setForm((f) => ({ ...f, fabric: e.target.value }))} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-field">
            <label>Price (₹)</label>
            <input type="number" required value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
          </div>
          <div className="form-field">
            <label>MRP (₹)</label>
            <input type="number" required value={form.mrp} onChange={(e) => setForm((f) => ({ ...f, mrp: e.target.value }))} />
          </div>
        </div>
        <div className="form-field">
          <label>Work / Embellishment</label>
          <input value={form.work} onChange={(e) => setForm((f) => ({ ...f, work: e.target.value }))} />
        </div>
        <div className="form-field">
          <label>Image URLs (comma separated)</label>
          <textarea rows={2} value={form.images} onChange={(e) => setForm((f) => ({ ...f, images: e.target.value }))} />
        </div>
        <div className="form-field">
          <label>Colors (comma separated)</label>
          <input value={form.colors} onChange={(e) => setForm((f) => ({ ...f, colors: e.target.value }))} />
        </div>
        <div className="form-field">
          <label>Tags (comma separated)</label>
          <input value={form.tags} onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))} />
        </div>

        <div className="form-field">
          <label>Stock by Size</label>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {variants.map((v) => (
              <div key={v.size} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', marginBottom: 4 }}>{v.size}</div>
                <input
                  type="number"
                  min="0"
                  style={{ width: 64 }}
                  value={v.stock}
                  onChange={(e) => handleVariantChange(v.size, e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="form-row" style={{ alignItems: 'center' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))}
            />
            Featured
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              checked={form.isNewArrival}
              onChange={(e) => setForm((f) => ({ ...f, isNewArrival: e.target.checked }))}
            />
            New Arrival
          </label>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Product'}
        </button>
      </form>
    </div>
  );
}
