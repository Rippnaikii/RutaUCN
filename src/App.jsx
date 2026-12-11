import { colors } from './theme';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { AuthProvider, useAuth } from './AuthContext';
import RutaUCNLogin from './RutaUCNLogin';
import RutaUCNDashboard from './RutaUCNDashboard';
import RutaUCNPublish from './RutaUCNPublish';
import RutaUCNMatch from './RutaUCNMatch';
import RutaUCNMyTrips from './RutaUCNMyTrips';
import RutaUCNProfile from './RutaUCNProfile';
import RutaUCNPublicProfile from './RutaUCNPublicProfile';
import RutaUCNAdmin from './RutaUCNAdmin';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.fondoGris,
          color: colors.azulMarino,
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontWeight: 700,
        }}
      >
        Cargando RutaUCN...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RutaUCNLogin />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <RutaUCNDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/publicar"
            element={
              <ProtectedRoute>
                <RutaUCNPublish />
              </ProtectedRoute>
            }
          />
          <Route
            path="/match"
            element={
              <ProtectedRoute>
                <RutaUCNMatch />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mis-viajes"
            element={
              <ProtectedRoute>
                <RutaUCNMyTrips />
              </ProtectedRoute>
            }
          />
          <Route
            path="/perfil"
            element={
              <ProtectedRoute>
                <RutaUCNProfile />
              </ProtectedRoute>
            }
          />
          <Route path="/estudiantes/:id" element={<ProtectedRoute><RutaUCNPublicProfile /></ProtectedRoute>} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <RutaUCNAdmin />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
      <Analytics />
    </AuthProvider>
  );
}

export default App;
