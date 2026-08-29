import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

export default function Account() {
  const { user, showToast } = useApp();
  const [form, setForm] = useState({
    first_name: user?.first_name || '', last_name: user?.last_name || '', email: user?.email || '',
    phone: user?.phone || '', address: user?.address || '', city: user?.city || '',
    state: user?.state || '', pincode: user?.pincode || '',
  });
  const [saving, setSaving] = useState(false);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch('/me/', form);
      showToast('Profile updated', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="container">
      <h1 className="page-title">My Profile</h1>
      <div className="account-card">
        <div className="account-avatar-row">
          <span className="avatar avatar-lg">{user.username[0].toUpperCase()}</span>
          <div><h3>{user.username}</h3><span className="text-muted">{user.email}</span></div>
        </div>
        <form className="checkout-form" onSubmit={save}>
          <div className="form-row">
            <input placeholder="First name" value={form.first_name} onChange={update('first_name')} />
            <input placeholder="Last name" value={form.last_name} onChange={update('last_name')} />
          </div>
          <input placeholder="Email" value={form.email} onChange={update('email')} />
          <input placeholder="Phone" value={form.phone} onChange={update('phone')} />
          <input placeholder="Address" value={form.address} onChange={update('address')} />
          <div className="form-row">
            <input placeholder="City" value={form.city} onChange={update('city')} />
            <input placeholder="State" value={form.state} onChange={update('state')} />
          </div>
          <input placeholder="PIN Code" value={form.pincode} onChange={update('pincode')} />
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
        </form>
      </div>
    </div>
  );
}
