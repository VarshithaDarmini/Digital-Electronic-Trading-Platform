import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import ProductCard from '../components/ProductCard';
import FindMyDeviceModal from '../components/FindMyDeviceModal';
import Loader from '../components/Loader';

const CATEGORIES = [
  { value: 'laptop', label: 'Laptops', icon: '💻' },
  { value: 'smartphone', label: 'Smartphones', icon: '📱' },
  { value: 'tv', label: 'TVs', icon: '📺' },
  { value: 'audio', label: 'Audio', icon: '🎧' },
  { value: 'camera', label: 'Cameras', icon: '📷' },
  { value: 'gaming', label: 'Gaming', icon: '🎮' },
  { value: 'wearable', label: 'Wearables', icon: '⌚' },
  { value: 'accessory', label: 'Accessories', icon: '🔌' },
];

export default function Home() {
  const { recentlyViewed, user } = useApp();
  const [featured, setFeatured] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAI, setShowAI] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const feat = await api.get('/products/?featured=1');
        setFeatured(feat.slice(0, 8));

        // "Recommended for you" - simple believable personalization:
        // uses the AI recommend endpoint with a broad budget so it surfaces
        // well-rated, in-demand products rather than a hardcoded list.
        const rec = await api.post(
          '/ai/recommend/',
          {
            budget_min: 0,
            budget_max: 200000,
            use_case: 'everyday',
            priorities: ['value', 'performance'],
          },
          { auth: false }
        );

        setRecommended(rec.matches.map((m) => m.product));
      } catch {
        /* ignore */
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="ai-badge hero-eyebrow">
              TechTrade Marketplace
            </span>

            <h1>Technology that fits your life.</h1>

            <p>
              Discover laptops, smartphones, TVs, audio and more — with
              smarter recommendations.
            </p>

            <div className="hero-actions">
              <Link to="/shop" className="btn btn-primary btn-lg">
                Explore Products
              </Link>

              <button
                className="btn btn-ai btn-lg"
                onClick={() => setShowAI(true)}
              >
                ✨ Find My Device
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">Popular Categories</h2>

          <div className="category-grid">
            {CATEGORIES.map((c) => (
              <Link
                to={`/shop?category=${c.value}`}
                key={c.value}
                className="category-tile"
              >
                <span className="category-icon">{c.icon}</span>
                <span>{c.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {loading ? (
        <Loader label="Loading products..." />
      ) : (
        <>
          <section className="section">
            <div className="container">
              <div className="section-header-row">
                <h2 className="section-title">Featured Products</h2>

                <Link to="/shop" className="section-link">
                  View all →
                </Link>
              </div>

              <div className="product-grid">
                {featured.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          </section>

          {recommended.length > 0 && (
            <section className="section section-tinted">
              <div className="container">
                <div className="section-header-row">
                  <h2 className="section-title">
                    ✨ Recommended for You
                  </h2>

                  <span className="section-sub">
                    Personalized based on ratings, value and demand
                  </span>
                </div>

                <div className="product-grid">
                  {recommended.slice(0, 6).map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </div>
            </section>
          )}

          {recentlyViewed.length > 0 && (
            <section className="section">
              <div className="container">
                <h2 className="section-title">Recently Viewed</h2>

                <div className="product-grid">
                  {recentlyViewed.slice(0, 6).map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {showAI && (
        <FindMyDeviceModal onClose={() => setShowAI(false)} />
      )}
    </div>
  );
}