import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/auth-store.js';

export default function ProtectedRoute({ children }) {
  const token = useAuthStore((state) => state.token);
  return token ? children : <Navigate to="/login" replace />;
}
