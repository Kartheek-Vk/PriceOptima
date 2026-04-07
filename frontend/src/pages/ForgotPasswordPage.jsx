import { useState } from 'react';
import AuthFormShell from '../components/AuthFormShell.jsx';
import { apiClient } from '../services/api.js';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('admin@priceoptima.local');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('Password123!');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const requestReset = async (event) => {
    event.preventDefault();
    setError('');
    const response = await apiClient.auth.forgotPassword({ email });
    setToken(response.data.data.resetToken || '');
    setMessage(response.data.data.message);
  };

  const resetPassword = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const response = await apiClient.auth.resetPassword({ token, password: newPassword });
      setMessage(response.data.data.message);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Reset failed.');
    }
  };

  return (
    <AuthFormShell
      title="Password recovery"
      subtitle="Generate a reset token and apply a new password without leaving the workspace."
      alternateLabel="Back to sign in"
      alternateHref="/login"
    >
      <form className="space-y-4" onSubmit={requestReset}>
        <input className="field" placeholder="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        <button className="btn-secondary w-full" type="submit">
          Generate Reset Token
        </button>
      </form>

      <form className="mt-6 space-y-4" onSubmit={resetPassword}>
        <input className="field" placeholder="Reset token" value={token} onChange={(event) => setToken(event.target.value)} />
        <input className="field" placeholder="New password" type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
        <button className="btn-primary w-full" type="submit">
          Reset Password
        </button>
      </form>

      {message ? <p className="mt-4 text-sm text-emerald-300">{message}</p> : null}
      {error ? <p className="mt-2 text-sm text-rose-300">{error}</p> : null}
    </AuthFormShell>
  );
}
