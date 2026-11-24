import { Navigate, Outlet } from 'react-router-dom';
import { tieneCredenciales } from '../services/api';

export default function RequireAdmin() {
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem('user'));
  } catch {
    user = null;
  }

  if (!user || !tieneCredenciales()) return <Navigate to="/login" replace />;
  if (user.role !== 'Admin') return <Navigate to="/" replace />;

  return <Outlet />;
}
