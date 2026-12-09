import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { perfil } = useAuth();

  const esConductor = perfil?.rol === 'conductor';

  const items = esConductor
    ? [
        { path: '/dashboard', label: 'Explorar', icon: '🧭' },
        { path: '/publicar', label: 'Publicar', icon: '➕' },
        { path: '/mis-viajes', label: 'Mis Rutas', icon: '🚘' },
        { path: '/perfil', label: 'Perfil', icon: '👤' },
      ]
    : [
        { path: '/dashboard', label: 'Viajes', icon: '🧭' },
        { path: '/mis-viajes', label: 'Reservas', icon: '🎫' },
        { path: '/perfil', label: 'Perfil', icon: '👤' },
      ];

  const styles = {
    wrapper: {
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      display: 'flex',
      justifyContent: 'center',
      backgroundColor: 'transparent',
      pointerEvents: 'none',
      zIndex: 100,
    },
    nav: {
      width: '100%',
      maxWidth: '420px',
      backgroundColor: '#FFFFFF',
      borderTop: '1px solid #E2E8F0',
      display: 'flex',
      justifyContent: 'space-around',
      padding: '8px 6px 10px 6px',
      boxShadow: '0 -4px 16px rgba(0, 51, 102, 0.06)',
      pointerEvents: 'auto',
    },
    button: (activo) => ({
      background: 'none',
      border: 'none',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '2px',
      cursor: 'pointer',
      padding: '4px 10px',
      borderRadius: '10px',
      color: activo ? '#003366' : '#64748B',
      fontWeight: activo ? '800' : '600',
      fontSize: '11px',
      backgroundColor: activo ? 'rgba(242, 169, 0, 0.16)' : 'transparent',
      minWidth: '64px',
    }),
    icon: {
      fontSize: '18px',
      lineHeight: '20px',
    },
  };

  return (
    <div style={styles.wrapper}>
      <nav style={styles.nav} aria-label="Navegación principal">
        {items.map((item) => {
          const activo = location.pathname === item.path;
          return (
            <button
              key={item.path}
              type="button"
              style={styles.button(activo)}
              onClick={() => navigate(item.path)}
            >
              <span style={styles.icon}>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default BottomNav;
