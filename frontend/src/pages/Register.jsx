import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Register() {
  const { register } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '', first_name: '', last_name: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Create your account</h1>
        <p className="auth-sub">Join TechTrade to shop, sell and get AI-powered recommendations.</p>
        <form onSubmit={onSubmit}>
          <div className="form-row">
            <input placeholder="First name" value={form.first_name} onChange={update('first_name')} />
            <input placeholder="Last name" value={form.last_name} onChange={update('last_name')} />
          </div>
          <label>Username</label>
          <input value={form.username} onChange={update('username')} required />
          <label>Email</label>
          <input type="email" value={form.email} onChange={update('email')} required />
          <label>Phone</label>
          <input value={form.phone} onChange={update('phone')} />
          <label>Password</label>
          <input type="password" value={form.password} onChange={update('password')} required minLength={6} />
          {error && <p className="form-error">{error}</p>}
          <button className="btn btn-primary btn-block btn-lg" disabled={loading}>{loading ? 'Creating account...' : 'Register'}</button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}
