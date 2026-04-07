import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthFormShell from '../components/AuthFormShell.jsx';
import { apiClient } from '../services/api.js';
import { useAuthStore } from '../store/auth-store.js';

export default function LoginPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const [form, setForm] = useState({ email: 'admin@priceoptima.local', password: 'Password123!' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await apiClient.auth.login(form);
      setSession(response.data.data);
      navigate('/');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthFormShell
      title="Welcome back"
      subtitle="Sign in to review pricing signals, demand forecasts, and retail alerts."
      alternateLabel="Create an account"
      alternateHref="/register"
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <input className="field" placeholder="Email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        <input className="field" placeholder="Password" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
        {error ? <p className="text-sm text-rose-300">{error}</p> : null}
        <button className="btn-primary w-full" disabled={loading} type="submit">
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
      <p className="mt-4 text-sm text-slate-400">
        <Link className="text-sky-300 hover:text-sky-200" to="/forgot-password">
          Forgot your password?
        </Link>
      </p>
    </AuthFormShell>
  );
}
