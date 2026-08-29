import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Loader from './Loader';

export default function ProtectedRoute({ children }) {
  const { user, authReady } = useApp();
  const location = useLocation();

  if (!authReady) return <Loader label="Checking your session..." />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}
