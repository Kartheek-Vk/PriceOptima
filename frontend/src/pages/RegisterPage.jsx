import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthFormShell from '../components/AuthFormShell.jsx';
import { apiClient } from '../services/api.js';
import { useAuthStore } from '../store/auth-store.js';

export default function RegisterPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    organizationName: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await apiClient.auth.register(form);
      setSession(response.data.data);
      navigate('/');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to register.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthFormShell
      title="Create workspace"
      subtitle="Start a new multi-tenant retail intelligence workspace for your team."
      alternateLabel="Back to sign in"
      alternateHref="/login"
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <input className="field" placeholder="Your name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
        <input className="field" placeholder="Organization name" value={form.organizationName} onChange={(event) => setForm({ ...form, organizationName: event.target.value })} />
        <input className="field" placeholder="Email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        <input className="field" placeholder="Password" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
        {error ? <p className="text-sm text-rose-300">{error}</p> : null}
        <button className="btn-primary w-full" disabled={loading} type="submit">
          {loading ? 'Creating...' : 'Create Account'}
        </button>
      </form>
    </AuthFormShell>
  );
}
