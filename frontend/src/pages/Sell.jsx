import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

const CATEGORIES = ['laptop', 'smartphone', 'tv', 'audio', 'camera', 'gaming', 'wearable', 'accessory'];
const CONDITIONS = [
  { value: 'new', label: 'New' }, { value: 'like_new', label: 'Like New' },
  { value: 'excellent', label: 'Excellent' }, { value: 'good', label: 'Good' }, { value: 'fair', label: 'Fair' },
];

export default function Sell() {
  const { user, showToast } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', brand: '', category: 'laptop', condition: 'good', price: '',
    configuration: '', description: '',
  });
  const [imageUrls, setImageUrls] = useState('');
  const [suggestion, setSuggestion] = useState(null);
  const [suggesting, setSuggesting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const getSuggestion = async () => {
    if (!form.price) { showToast('Enter your asking price first', 'info'); return; }
    setSuggesting(true);
    try {
      const result = await api.post('/price-suggestion/', {
        category: form.category, condition: form.condition, price: form.price, brand: form.brand,
      }, { auth: false });
      setSuggestion(result);
    } catch (e) {
      showToast(e.message, 'error');
    } finally {
      setSuggesting(false);
    }
  };

  const publish = async (e) => {
    e.preventDefault();
    if (!user) { showToast('Please login to publish a listing', 'info'); return; }
    setSubmitting(true);
    setError('');
    try {
      const image_urls = imageUrls.split(',').map((s) => s.trim()).filter(Boolean);
      await api.post('/listings/', { ...form, image_urls });
      showToast('Listing published', 'success');
      navigate('/sell/listings');
    } catch (e2) {
      setError(e2.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container sell-page">
      <h1 className="page-title">Sell Your Electronics</h1>
      {!user && <p className="empty-note">You'll need to <Link to="/login">login</Link> to publish your listing.</p>}

      <div className="sell-layout">
        <form className="checkout-form" onSubmit={publish}>
          <div className="form-row">
            <input placeholder="Brand (e.g. Dell)" value={form.brand} onChange={update('brand')} required />
            <input placeholder="Model (e.g. Dell G15)" value={form.name} onChange={update('name')} required />
          </div>
          <div className="form-row">
            <select value={form.category} onChange={update('category')}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
            </select>
            <select value={form.condition} onChange={update('condition')}>
              {CONDITIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <input placeholder="Configuration (e.g. 16GB RAM, 512GB SSD)" value={form.configuration} onChange={update('configuration')} />
          <div className="form-row">
            <input type="number" placeholder="Asking Price (₹)" value={form.price} onChange={update('price')} required />
            <button type="button" className="btn btn-ai btn-sm" onClick={getSuggestion} disabled={suggesting}>
              {suggesting ? 'Thinking...' : '✨ Smart Price Suggestion'}
            </button>
          </div>

          {suggestion && (
            <div className="ai-summary-card">
              <span className="ai-badge">✨ Smart Price Suggestion</span>
              <p>Your asking price: <strong>₹{Number(suggestion.asking_price).toLocaleString('en-IN')}</strong></p>
              <p>Suggested range: <strong>₹{suggestion.suggested_min.toLocaleString('en-IN')} – ₹{suggestion.suggested_max.toLocaleString('en-IN')}</strong></p>
              <p className="text-muted">{suggestion.explanation}</p>
            </div>
          )}

          <textarea placeholder="Description" rows={4} value={form.description} onChange={update('description')} />
          <input placeholder="Photo URLs (comma separated, optional)" value={imageUrls} onChange={(e) => setImageUrls(e.target.value)} />

          {error && <p className="form-error">{error}</p>}
          <button className="btn btn-primary btn-block btn-lg" disabled={submitting}>{submitting ? 'Publishing...' : 'Publish Listing'}</button>
        </form>
      </div>
    </div>
  );
}
