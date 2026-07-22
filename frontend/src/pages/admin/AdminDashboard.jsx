import { useEffect, useState } from 'react';
import { categoryApi, orderApi, productApi } from '../../api/endpoints';
import Loader from '../../components/Loader';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const load = async () => {
      const [productsRes, categoriesRes, ordersRes] = await Promise.all([
        productApi.list({ limit: 1 }),
        categoryApi.list(),
        orderApi.all({ limit: 100 }),
      ]);
      const revenue = ordersRes.data.orders.reduce((sum, o) => sum + o.totalPrice, 0);
      setStats({
        products: productsRes.data.total,
        categories: categoriesRes.data.categories.length,
        orders: ordersRes.data.total,
        revenue,
      });
    };
    load();
  }, []);

  if (!stats) return <Loader />;

  return (
    <div>
      <h1>Dashboard</h1>
      <div className="admin-stats">
        <div className="card admin-stat-card">
          <div className="stat-value">{stats.products}</div>
          <div className="stat-label">Products</div>
        </div>
        <div className="card admin-stat-card">
          <div className="stat-value">{stats.categories}</div>
          <div className="stat-label">Categories</div>
        </div>
        <div className="card admin-stat-card">
          <div className="stat-value">{stats.orders}</div>
          <div className="stat-label">Orders</div>
        </div>
        <div className="card admin-stat-card">
          <div className="stat-value">₹{stats.revenue}</div>
          <div className="stat-label">Revenue (recent)</div>
        </div>
      </div>
    </div>
  );
}
