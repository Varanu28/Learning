import './Loader.css';

export default function Loader({ label = 'Loading...' }) {
  return (
    <div className="ordni-loader">
      <div className="ordni-spinner" />
      <span>{label}</span>
    </div>
  );
}
