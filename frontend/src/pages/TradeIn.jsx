import { useState, useEffect } from 'react';
import { api } from '../services/api';

const CATEGORIES = ['laptop', 'smartphone', 'tv', 'audio', 'camera', 'gaming', 'wearable', 'accessory'];
const CONDITIONS = ['new', 'like_new', 'excellent', 'good', 'fair'];

export default function TradeIn() {
  const [oldDevice, setOldDevice] = useState({ category: 'laptop', brand: '', condition: 'good', original_price: '', age_years: 1 });
  const [resale, setResale] = useState(null);
  const [products, setProducts] = useState([]);
  const [selectedUpgrade, setSelectedUpgrade] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get(`/products/?category=${oldDevice.category}&sort=rating`).then(setProducts).catch(() => setProducts([]));
  }, [oldDevice.category]);

  const estimate = async () => {
    if (!oldDevice.original_price) return;
    setLoading(true);
    try {
      const result = await api.post('/trade-in/estimate/', oldDevice, { auth: false });
      setResale(result);
    } finally {
      setLoading(false);
    }
  };

  const upgradeCost = selectedUpgrade && resale
    ? Math.max(0, Number(selectedUpgrade.price) - resale.estimated_resale_value)
    : null;

  return (
    <div className="container">
      <h1 className="page-title">Trade-In & Upgrade</h1>
      <p className="page-sub">Estimate your current device's resale value and see what it takes to upgrade.</p>

      <div className="tradein-layout">
        <div className="checkout-form">
          <h2>Your Current Device</h2>
          <select value={oldDevice.category} onChange={(e) => setOldDevice({ ...oldDevice, category: e.target.value })}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>
          <input placeholder="Brand (e.g. Dell)" value={oldDevice.brand} onChange={(e) => setOldDevice({ ...oldDevice, brand: e.target.value })} />
          <select value={oldDevice.condition} onChange={(e) => setOldDevice({ ...oldDevice, condition: e.target.value })}>
            {CONDITIONS.map((c) => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
          </select>
          <input type="number" placeholder="Original purchase price (₹)" value={oldDevice.original_price} onChange={(e) => setOldDevice({ ...oldDevice, original_price: e.target.value })} />
          <input type="number" placeholder="Age (years)" value={oldDevice.age_years} onChange={(e) => setOldDevice({ ...oldDevice, age_years: e.target.value })} />
          <button className="btn btn-ai" onClick={estimate} disabled={loading}>{loading ? 'Estimating...' : '✨ Estimate Resale Value'}</button>

          {resale && (
            <div className="ai-summary-card">
              <span className="ai-badge">✨ Estimated Resale Value</span>
              <p className="price-lg">₹{resale.estimated_resale_value.toLocaleString('en-IN')}</p>
              <p className="text-muted">{resale.explanation}</p>
            </div>
          )}
        </div>

        <div className="checkout-form">
          <h2>Choose Your Upgrade</h2>
          <div className="upgrade-list">
            {products.slice(0, 6).map((p) => (
              <button
                key={p.id}
                className={`upgrade-option ${selectedUpgrade?.id === p.id ? 'selected' : ''}`}
                onClick={() => setSelectedUpgrade(p)}
              >
                <img src={p.image} alt={p.name} />
                <span>{p.brand} {p.name}</span>
                <strong>₹{Number(p.price).toLocaleString('en-IN')}</strong>
              </button>
            ))}
          </div>

          {selectedUpgrade && resale && (
            <div className="ai-summary-card">
              <p>Estimated upgrade cost:</p>
              <p className="price-lg">₹{upgradeCost.toLocaleString('en-IN')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
