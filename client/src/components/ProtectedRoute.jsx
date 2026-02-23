import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

/**
 * Wraps a route – redirects to /login if not authenticated.
 */
export default function ProtectedRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();

    if (loading) return <Loader text="Checking authentication..." />;
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    return children;
}
