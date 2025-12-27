import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

/**
 * Protected Route component with role-based access control
 */
export const ProtectedRoute = ({ children, requiredRole }) => {
  const { currentUser, userProfile, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh' 
      }}>
        <p>Yükleniyor...</p>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (!userProfile?.isActive) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        flexDirection: 'column'
      }}>
        <h2>Hesap Devre Dışı</h2>
        <p>Hesabınız yönetici tarafından devre dışı bırakılmıştır.</p>
        <p>Lütfen sistem yöneticisi ile iletişime geçin.</p>
      </div>
    );
  }

  // Check role-based access
  if (requiredRole) {
    if (Array.isArray(requiredRole)) {
      if (!requiredRole.includes(userProfile?.role)) {
        return <Navigate to="/" replace />;
      }
    } else {
      if (userProfile?.role !== requiredRole) {
        return <Navigate to="/" replace />;
      }
    }
  }

  return children;
};

export default ProtectedRoute;

