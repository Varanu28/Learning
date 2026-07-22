import { Link } from 'react-router-dom';
import './CategoryTile.css';

export default function CategoryTile({ category }) {
  return (
    <Link to={`/shop?category=${category.slug}`} className="category-tile">
      <img src={category.image} alt={category.name} loading="lazy" />
      <div className="category-tile-overlay">
        <span>{category.name}</span>
      </div>
    </Link>
  );
}
