import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

const USE_CASES = [
  { value: 'programming', label: 'Programming' },
  { value: 'gaming', label: 'Gaming' },
  { value: 'editing', label: 'Video/Photo Editing' },
  { value: 'business', label: 'Business' },
  { value: 'everyday', label: 'Everyday Use' },
  { value: 'photography', label: 'Photography' },
];

const PRIORITIES = ['performance', 'battery', 'portability', 'value', 'gaming', 'productivity'];
const CATEGORIES = [
  { value: '', label: 'Any category' },
  { value: 'laptop', label: 'Laptops' },
  { value: 'smartphone', label: 'Smartphones' },
  { value: 'tv', label: 'TVs' },
  { value: 'audio', label: 'Audio' },
  { value: 'gaming', label: 'Gaming' },
];

export default function FindMyDeviceModal({ onClose }) {
  const [step, setStep] = useState(1);
  const [budgetMin, setBudgetMin] = useState(30000);
  const [budgetMax, setBudgetMax] = useState(90000);
  const [useCase, setUseCase] = useState('programming');
  const [category, setCategory] = useState('');
  const [priorities, setPriorities] = useState(['performance', 'battery']);
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState(null);
  const [error, setError] = useState('');

  const togglePriority = (p) => {
    setPriorities((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));
  };

  const runSearch = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.post('/ai/recommend/', {
        budget_min: budgetMin, budget_max: budgetMax, use_case: useCase, priorities, category,
      }, { auth: false });
      setMatches(data.matches);
      setStep(3);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal ai-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>

        {step < 3 && (
          <>
            <div className="ai-modal-header">
              <span className="ai-badge">✨ Find My Device</span>
              <h2>Let's find your perfect device</h2>
              <p>Answer a couple of quick questions and we'll match you with the best options.</p>
            </div>

            {step === 1 && (
              <div className="ai-modal-step">
                <label className="field-label">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>

                <label className="field-label">Budget (₹)</label>
                <div className="budget-row">
                  <input type="number" value={budgetMin} onChange={(e) => setBudgetMin(Number(e.target.value))} min="0" step="1000" />
                  <span>to</span>
                  <input type="number" value={budgetMax} onChange={(e) => setBudgetMax(Number(e.target.value))} min="0" step="1000" />
                </div>

                <label className="field-label">Primary use</label>
                <div className="chip-select">
                  {USE_CASES.map((u) => (
                    <button
                      key={u.value}
                      className={`chip-option ${useCase === u.value ? 'selected' : ''}`}
                      onClick={() => setUseCase(u.value)}
                      type="button"
                    >
                      {u.label}
                    </button>
                  ))}
                </div>

                <button className="btn btn-primary btn-block" onClick={() => setStep(2)}>Next</button>
              </div>
            )}

            {step === 2 && (
              <div className="ai-modal-step">
                <label className="field-label">What matters most to you? (select any)</label>
                <div className="chip-select">
                  {PRIORITIES.map((p) => (
                    <button
                      key={p}
                      className={`chip-option ${priorities.includes(p) ? 'selected' : ''}`}
                      onClick={() => togglePriority(p)}
                      type="button"
                    >
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </button>
                  ))}
                </div>
                {error && <p className="form-error">{error}</p>}
                <div className="ai-modal-footer-row">
                  <button className="btn btn-outline" onClick={() => setStep(1)}>Back</button>
                  <button className="btn btn-primary" onClick={runSearch} disabled={loading}>
                    {loading ? 'Finding matches...' : '✨ Show My Matches'}
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {step === 3 && matches && (
          <div className="ai-results">
            <div className="ai-modal-header">
              <span className="ai-badge">✨ Your Best Matches</span>
              <h2>Here's what fits you best</h2>
            </div>
            {matches.length === 0 ? (
              <p className="empty-note">No strong matches found for these filters — try widening your budget.</p>
            ) : (
              <div className="match-list">
                {matches.map((m, idx) => (
                  <Link to={`/product/${m.product.id}`} key={m.product.id} className="match-card" onClick={onClose}>
                    <div className="match-rank">{idx + 1}</div>
                    <img src={m.product.image} alt={m.product.name} />
                    <div className="match-body">
                      <div className="match-title-row">
                        <h4>{m.product.brand} {m.product.name}</h4>
                        <span className="match-percent">{m.match_percent}% match</span>
                      </div>
                      <p className="match-price">₹{Number(m.product.price).toLocaleString('en-IN')}</p>
                      <ul className="match-reasons">
                        {m.reasons.map((r, i) => <li key={i}>{r}</li>)}
                      </ul>
                    </div>
                  </Link>
                ))}
              </div>
            )}
            <button className="btn btn-outline btn-block" onClick={() => setStep(1)}>Search Again</button>
          </div>
        )}
      </div>
    </div>
  );
}
