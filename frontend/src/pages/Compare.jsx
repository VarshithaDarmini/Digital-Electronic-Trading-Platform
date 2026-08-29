import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

const SPEC_ROWS = [
  ['price', 'Price', (v) => `₹${Number(v).toLocaleString('en-IN')}`],
  ['brand', 'Brand', (v) => v],
  ['processor', 'CPU', (v) => v || '—'],
  ['ram', 'RAM', (v) => v || '—'],
  ['storage', 'Storage', (v) => v || '—'],
  ['display', 'Display', (v) => v || '—'],
  ['battery', 'Battery', (v) => v || '—'],
  ['gpu', 'GPU', (v) => v || '—'],
  ['weight', 'Weight', (v) => v || '—'],
  ['warranty', 'Warranty', (v) => v || '—'],
  ['rating', 'Rating', (v) => `★ ${v}`],
  ['in_stock', 'Availability', (v) => (v ? 'In Stock' : 'Out of Stock')],
];

const PRIORITY_OPTIONS = ['performance', 'price', 'battery', 'portability', 'gaming', 'productivity'];

export default function Compare() {
  const [params] = useSearchParams();
  const ids = (params.get('ids') || '').split(',').filter(Boolean);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [priorities, setPriorities] = useState(['performance', 'price', 'battery', 'portability']);
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (ids.length < 2) { setLoading(false); return; }
    setLoading(true);
    Promise.all(ids.map((id) => api.get(`/products/${id}/`)))
      .then((data) => setProducts(data))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.get('ids')]);

  const runAiCompare = useCallback(async () => {
    if (products.length < 2) return;
    setAiLoading(true);
    try {
      const result = await api.post('/ai/compare/', {
        product_ids: products.map((p) => p.id), priorities,
      }, { auth: false });
      setAiResult(result);
    } catch {
      setAiResult(null);
    } finally {
      setAiLoading(false);
    }
  }, [products, priorities]);

  useEffect(() => { if (products.length >= 2) runAiCompare(); }, [products, priorities, runAiCompare]);

  const togglePriority = (p) => {
    setPriorities((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));
  };

  if (loading) return <Loader label="Loading comparison..." />;

  if (ids.length < 2 || products.length < 2) {
    return (
      <div className="container">
        <EmptyState
          icon="⚖"
          title="Select products to compare"
          message="Pick 2 to 4 products from the Shop page and tap Compare Now."
          actionLabel="Browse Products"
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <div className="container compare-page">
      <h1 className="page-title">Compare Products</h1>

      <div className="compare-priority-bar">
        <span>Prioritize:</span>
        <div className="chip-select">
          {PRIORITY_OPTIONS.map((p) => (
            <button
              key={p}
              className={`chip-option ${priorities.includes(p) ? 'selected' : ''}`}
              onClick={() => togglePriority(p)}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {aiLoading ? <Loader label="Analyzing products..." /> : aiResult && (
        <div className="ai-summary-card compare-verdict">
          <span className="ai-badge">✨ AI Comparison Result</span>
          <p><strong>Best overall for your selected priorities: {aiResult.best_overall}</strong></p>
          <p>{aiResult.verdict}</p>
        </div>
      )}

      <div className="compare-table-wrap">
        <table className="compare-table">
          <thead>
            <tr>
              <th></th>
              {products.map((p) => (
                <th key={p.id} className={aiResult && aiResult.winner_id === p.id ? 'winner-col' : ''}>
                  <img src={p.image} alt={p.name} />
                  <div>{p.brand} {p.name}</div>
                  {aiResult && aiResult.winner_id === p.id && <span className="winner-tag">✨ Best Pick</span>}
                  <Link to={`/product/${p.id}`} className="btn btn-outline btn-xs">View</Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SPEC_ROWS.map(([key, label, fmt]) => (
              <tr key={key}>
                <td className="row-label">{label}</td>
                {products.map((p) => <td key={p.id}>{fmt(p[key])}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
