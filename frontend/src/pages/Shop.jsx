import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

const CATEGORIES = ['laptop', 'smartphone', 'tv', 'audio', 'camera', 'gaming', 'wearable', 'accessory'];
const BRANDS = ['HP', 'Dell', 'Lenovo', 'ASUS', 'Apple', 'Samsung', 'Google', 'OnePlus', 'Xiaomi', 'LG', 'Sony', 'TCL',
  'Bose', 'JBL', 'Canon', 'GoPro', 'PlayStation', 'Xbox', 'Nintendo', 'Fitbit', 'Logitech', 'Anker'];
const CONDITIONS = ['new', 'like_new', 'excellent', 'good', 'fair'];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [compareList, setCompareList] = useState([]);

  const category = params.get('category') || '';
  const brand = params.get('brand') || '';
  const condition = params.get('condition') || '';
  const search = params.get('search') || '';
  const sort = params.get('sort') || '';
  const minPrice = params.get('min_price') || '';
  const maxPrice = params.get('max_price') || '';
  const minRating = params.get('min_rating') || '';

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next);
  };

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (category) qs.set('category', category);
      if (brand) qs.set('brand', brand);
      if (condition) qs.set('condition', condition);
      if (search) qs.set('search', search);
      if (sort) qs.set('sort', sort);
      if (minPrice) qs.set('min_price', minPrice);
      if (maxPrice) qs.set('max_price', maxPrice);
      if (minRating) qs.set('min_rating', minRating);
      const data = await api.get(`/products/?${qs.toString()}`);
      setProducts(data);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, brand, condition, search, sort, minPrice, maxPrice, minRating]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const toggleCompare = (product) => {
    setCompareList((prev) => {
      const exists = prev.find((p) => p.id === product.id);
      if (exists) return prev.filter((p) => p.id !== product.id);
      if (prev.length >= 4) return prev;
      return [...prev, product];
    });
  };

  const goCompare = () => {
    navigate(`/compare?ids=${compareList.map((p) => p.id).join(',')}`);
  };

  const clearFilters = () => setParams({});

  return (
    <div className="container shop-page">
      <aside className="shop-filters">
        <div className="filter-header-row">
          <h3>Filters</h3>
          <button className="link-btn" onClick={clearFilters}>Clear all</button>
        </div>

        <div className="filter-group">
          <label>Category</label>
          <select value={category} onChange={(e) => update('category', e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}s</option>)}
          </select>
        </div>

        <div className="filter-group">
          <label>Brand</label>
          <select value={brand} onChange={(e) => update('brand', e.target.value)}>
            <option value="">All brands</option>
            {BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>

        <div className="filter-group">
          <label>Condition</label>
          <select value={condition} onChange={(e) => update('condition', e.target.value)}>
            <option value="">Any condition</option>
            {CONDITIONS.map((c) => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
          </select>
        </div>

        <div className="filter-group">
          <label>Price range (₹)</label>
          <div className="budget-row">
            <input type="number" placeholder="Min" value={minPrice} onChange={(e) => update('min_price', e.target.value)} />
            <span>–</span>
            <input type="number" placeholder="Max" value={maxPrice} onChange={(e) => update('max_price', e.target.value)} />
          </div>
        </div>

        <div className="filter-group">
          <label>Minimum rating</label>
          <select value={minRating} onChange={(e) => update('min_rating', e.target.value)}>
            <option value="">Any rating</option>
            <option value="4.5">4.5+ ★</option>
            <option value="4">4.0+ ★</option>
            <option value="3.5">3.5+ ★</option>
          </select>
        </div>
      </aside>

      <div className="shop-main">
        <div className="shop-toolbar">
          <span className="result-count">{loading ? 'Searching...' : `${products.length} products`}</span>
          <select className="sort-select" value={sort} onChange={(e) => update('sort', e.target.value)}>
            <option value="">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="popularity">Most Popular</option>
            <option value="newest">Newest</option>
          </select>
        </div>

        {loading ? <Loader /> : products.length === 0 ? (
          <EmptyState icon="🔍" title="No products found" message="Try adjusting your filters or search term." />
        ) : (
          <div className="product-grid">
            {products.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onCompareToggle={toggleCompare}
                isComparing={compareList.some((c) => c.id === p.id)}
              />
            ))}
          </div>
        )}
      </div>

      {compareList.length > 0 && (
        <div className="compare-tray">
          <span>{compareList.length} product{compareList.length > 1 ? 's' : ''} selected</span>
          <button className="btn btn-primary btn-sm" disabled={compareList.length < 2} onClick={goCompare}>
            Compare Now
          </button>
        </div>
      )}
    </div>
  );
}
