import { colors } from '../theme';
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
      maxWidth: '680px',
      backgroundColor: colors.blanco,
      borderTop: `1px solid ${colors.borde}`,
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
      color: activo ? colors.azulOceano : colors.textoSecundario,
      fontWeight: activo ? '800' : '600',
      fontSize: '11px',
      backgroundColor: activo ? colors.azulSuave : 'transparent',
      minWidth: '64px',
    }),
    icon: {
      fontSize: '18px',
      lineHeight: '20px',
    },
  };

  return (
    <div style={styles.wrapper}>
      <nav className="bottom-nav" style={styles.nav} aria-label="Navegación principal">
        {items.map((item) => {
          const activo = location.pathname === item.path;
          return (
            <button
              aria-current={activo ? 'page' : undefined}
              key={item.path}
              type="button"
              style={styles.button(activo)}
              onClick={() => navigate(item.path)}
            >
              <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {item.path === '/dashboard' ? <><circle cx="12" cy="12" r="9" /><path d="m16 8-2 6-6 2 2-6Z" /></> : item.path === '/publicar' ? <><rect x="3" y="3" width="18" height="18" rx="5" /><path d="M12 7v10M7 12h10" /></> : item.path === '/perfil' ? <><circle cx="12" cy="8" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2" /></> : <><rect x="3" y="5" width="18" height="15" rx="3" /><path d="M8 3v4M16 3v4M3 11h18m-12 4 2 2 4-3" /></>}
              </svg>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default BottomNav;
