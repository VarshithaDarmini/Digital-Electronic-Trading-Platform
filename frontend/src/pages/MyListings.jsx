import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

export default function MyListings() {
  const { user, showToast } = useApp();
  const [listings, setListings] = useState([]);
  const [allListings, setAllListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [mine, all] = await Promise.all([
        api.get('/listings/?mine=1'),
        api.get('/listings/'),
      ]);
      setListings(mine);
      setAllListings(all.filter((l) => l.seller !== user?.id));
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const expressInterest = async (listingId) => {
    try {
      await api.post(`/listings/${listingId}/interest/`, {});
      showToast('Interest sent to seller', 'success');
      load();
    } catch (e) {
      showToast(e.message, 'error');
    }
  };

  if (loading) return <Loader label="Loading listings..." />;

  return (
    <div className="container">
      <h1 className="page-title">My Listings</h1>
      {listings.length === 0 ? (
        <EmptyState icon="🏷" title="No listings yet" message="Sell your first device to see it here." actionLabel="Sell an Item" actionTo="/sell" />
      ) : (
        <div className="listing-grid">
          {listings.map((l) => (
            <div key={l.id} className="listing-card">
              <img src={l.images[0]?.image} alt={l.name} />
              <div className="listing-card-body">
                <span className="product-brand">{l.brand}</span>
                <h3>{l.name}</h3>
                <p className="price">₹{Number(l.price).toLocaleString('en-IN')}</p>
                <span className={`status-chip status-${l.status}`}>{l.status}</span>
                <p className="text-muted">{l.interest_count} buyer{l.interest_count === 1 ? '' : 's'} interested</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <h2 className="section-title" style={{ marginTop: 48 }}>Marketplace Listings</h2>
      {allListings.length === 0 ? (
        <p className="empty-note">No other marketplace listings right now.</p>
      ) : (
        <div className="listing-grid">
          {allListings.map((l) => (
            <div key={l.id} className="listing-card">
              <img src={l.images[0]?.image} alt={l.name} />
              <div className="listing-card-body">
                <span className="product-brand">{l.brand} · sold by {l.seller_name}</span>
                <h3>{l.name}</h3>
                <p className="text-muted">{l.configuration}</p>
                <p className="price">₹{Number(l.price).toLocaleString('en-IN')}</p>
                <button className="btn btn-outline btn-sm" onClick={() => expressInterest(l.id)}>♡ I'm Interested</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
