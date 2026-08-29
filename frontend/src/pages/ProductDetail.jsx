import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

const SPEC_FIELDS = [
  ['processor', 'Processor'], ['ram', 'RAM'], ['storage', 'Storage'], ['display', 'Display'],
  ['gpu', 'GPU'], ['battery', 'Battery'], ['weight', 'Weight'], ['operating_system', 'Operating System'],
];

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, wishlist, toggleWishlist, addToCart, trackRecentlyViewed, showToast } = useApp();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState(null);
  const [smartPick, setSmartPick] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    (async () => {
      try {
        const data = await api.get(`/products/${id}/`);
        setProduct(data);
        trackRecentlyViewed(data);

        const [rev, sum] = await Promise.all([
          api.get(`/reviews/?product=${id}`),
          api.get(`/reviews/summary/?product=${id}`),
        ]);
        setReviews(rev);
        setSummary(sum);

        const pick = await api.post('/ai/score/', {
          product_id: id, use_case: 'everyday', priorities: ['performance', 'value', 'battery', 'portability'],
        }, { auth: false });
        setSmartPick(pick);
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) { showToast('Please login to write a review', 'info'); return; }
    setSubmittingReview(true);
    setReviewError('');
    try {
      await api.post('/reviews/', { product: id, ...reviewForm });
      const [rev, sum] = await Promise.all([
        api.get(`/reviews/?product=${id}`),
        api.get(`/reviews/summary/?product=${id}`),
      ]);
      setReviews(rev);
      setSummary(sum);
      setReviewForm({ rating: 5, title: '', comment: '' });
      showToast('Review submitted', 'success');
    } catch (e2) {
      setReviewError(e2.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <Loader label="Loading product..." />;
  if (!product) return <EmptyState icon="❓" title="Product not found" message="This product may have been removed." actionLabel="Back to Shop" actionTo="/shop" />;

  const inWishlist = wishlist.some((w) => w.product === product.id);
  const gallery = [product.image, ...(product.gallery || []).map((g) => g.image)];

  return (
    <div className="container pdp">
      <div className="pdp-top">
        <div className="pdp-gallery">
          <div className="pdp-main-image">
            <img src={gallery[0]} alt={product.name} />
          </div>
          {gallery.length > 1 && (
            <div className="pdp-thumbs">
              {gallery.map((g, i) => <img key={i} src={g} alt="" />)}
            </div>
          )}
        </div>

        <div className="pdp-info">
          <span className="product-brand">{product.brand}</span>
          <h1>{product.name}</h1>
          <div className="product-rating">
            <span className="stars">★ {product.rating}</span>
            <span className="review-count">{product.review_count} reviews</span>
          </div>

          <div className="pdp-price-row">
            <span className="price-lg">₹{Number(product.price).toLocaleString('en-IN')}</span>
            {product.discount_percent > 0 && (
              <>
                <span className="price-strike">₹{Number(product.original_price).toLocaleString('en-IN')}</span>
                <span className="chip chip-sale">-{product.discount_percent}%</span>
              </>
            )}
          </div>

          <p className={`stock-line ${product.in_stock ? 'in-stock' : 'out-stock'}`}>
            {product.in_stock ? `In Stock (${product.stock} available)` : 'Out of Stock'}
          </p>
          <p className="warranty-line">🛡 {product.warranty}</p>

          <div className="pdp-qty-row">
            <label>Qty</label>
            <div className="qty-stepper">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))}>+</button>
            </div>
          </div>

          <div className="pdp-actions">
            <button
              className="btn btn-primary btn-lg"
              disabled={!product.in_stock}
              onClick={() => { if (!user) return showToast('Please login to continue', 'info'); addToCart(product.id, qty); }}
            >
              Add to Cart
            </button>
            <button
              className="btn btn-dark btn-lg"
              disabled={!product.in_stock}
              onClick={async () => {
                if (!user) return showToast('Please login to continue', 'info');
                await addToCart(product.id, qty);
                navigate('/checkout');
              }}
            >
              Buy Now
            </button>
          </div>
          <div className="pdp-secondary-actions">
            <button className={`btn btn-outline ${inWishlist ? 'active' : ''}`} onClick={() => {
              if (!user) return showToast('Please login to continue', 'info');
              toggleWishlist(product.id);
            }}>
              {inWishlist ? '♥ Wishlisted' : '♡ Wishlist'}
            </button>
            <Link to={`/compare?ids=${product.id}`} className="btn btn-outline">⚖ Compare</Link>
          </div>

          {smartPick && (
            <div className="smart-pick-card">
              <span className="ai-badge">✨ TechTrade Smart Pick</span>
              <p className="smart-pick-verdict">{smartPick.verdict} — {smartPick.reasons[0]}</p>
              <div className="indicator-grid">
                {Object.entries(smartPick.indicators).map(([key, val]) => (
                  <div key={key} className="indicator">
                    <div className="indicator-label">{key.charAt(0).toUpperCase() + key.slice(1)}</div>
                    <div className="indicator-bar"><div className="indicator-fill" style={{ width: `${val}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <section className="pdp-section">
        <h2>Specifications</h2>
        <div className="spec-table">
          {SPEC_FIELDS.filter(([key]) => product[key]).map(([key, label]) => (
            <div key={key} className="spec-row">
              <span className="spec-label">{label}</span>
              <span className="spec-value">{product[key]}</span>
            </div>
          ))}
        </div>
      </section>

      {product.description && (
        <section className="pdp-section">
          <h2>Product Description</h2>
          <p className="pdp-description">{product.description}</p>
        </section>
      )}

      <section className="pdp-section">
        <h2>Customer Reviews</h2>

        {summary && summary.review_count > 0 && (
          <div className="ai-summary-card">
            <span className="ai-badge">✨ AI Review Summary</span>
            <p>{summary.summary}</p>
          </div>
        )}

        {reviews.length === 0 ? (
          <p className="empty-note">No reviews yet. Be the first to review this product.</p>
        ) : (
          <div className="review-list">
            {reviews.map((r) => (
              <div key={r.id} className="review-item">
                <div className="review-item-head">
                  <span className="stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                  <strong>{r.title}</strong>
                  {r.verified_purchase && <span className="verified-badge">Verified Purchase ✓</span>}
                </div>
                <p>{r.comment}</p>
                <span className="review-meta">{r.username} · {new Date(r.created_at).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        )}

        <form className="review-form" onSubmit={submitReview}>
          <h3>Write a review</h3>
          {!user && <p className="empty-note">Login to write a review.</p>}
          <fieldset disabled={!user}>
            <div className="rating-input">
              {[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} className={n <= reviewForm.rating ? 'star-selected' : 'star'} onClick={() => setReviewForm((f) => ({ ...f, rating: n }))}>★</button>
              ))}
            </div>
            <input placeholder="Review title" value={reviewForm.title} onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))} required />
            <textarea placeholder="Share your experience..." value={reviewForm.comment} onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))} required rows={3} />
            {reviewError && <p className="form-error">{reviewError}</p>}
            <button className="btn btn-primary" disabled={submittingReview}>{submittingReview ? 'Submitting...' : 'Submit Review'}</button>
          </fieldset>
        </form>
      </section>
    </div>
  );
}
