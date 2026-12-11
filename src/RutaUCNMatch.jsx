import { StudentLink } from './components/StudentIdentity';
import TripRoute from './components/TripRoute';
import PageHeader from './components/PageHeader';
import { colors } from './theme';
import { useLocation, useNavigate } from 'react-router-dom';
import { crearEnlaceWhatsApp } from './utils/whatsapp';
import { calcularDesgloseViaje } from './utils/pricing';
import BottomNav from './components/BottomNav';

const RutaUCNMatch = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const viajeGuardado = (() => {
    try {
      const raw = sessionStorage.getItem('rutaucn_ultimo_match');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const viaje = location.state?.viaje || viajeGuardado;


  const styles = {
    container: {
      backgroundColor: colors.fondoGris,
      minHeight: '100vh',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      paddingBottom: '88px',
      boxSizing: 'border-box',
    },
    mobileWrapper: {
      width: '100%',
      maxWidth: '680px',
      backgroundColor: colors.fondoGris,
      minHeight: 'calc(100vh - 88px)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      padding: '20px',
      boxSizing: 'border-box',
    },
    successCard: {
      backgroundColor: colors.blanco,
      borderRadius: '24px',
      padding: '32px 22px',
      textAlign: 'center',
      boxShadow: '0 16px 36px rgba(0, 51, 102, 0.08)',
      border: `1px solid ${colors.lineaMenu}`,
    },
    iconContainer: {
      width: '72px',
      height: '72px',
      backgroundColor: colors.amarilloMostaza,
      borderRadius: '36px',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      margin: '0 auto 18px auto',
    },
    checkIcon: {
      color: colors.azulMarino,
      fontSize: '36px',
      fontWeight: 'bold',
    },
    title: {
      fontSize: '26px',
      color: colors.azulMarino,
      fontWeight: '800',
      margin: '0 0 8px 0',
      letterSpacing: '-0.4px',
    },
    subtitle: {
      fontSize: '14px',
      color: colors.textoSecundario,
      margin: '0 0 24px 0',
      lineHeight: '1.5',
    },
    detailsBox: {
      backgroundColor: colors.fondoGris,
      borderRadius: '14px',
      padding: '16px',
      textAlign: 'left',
      marginBottom: '22px',
      border: `1px solid ${colors.lineaMenu}`,
    },
    detailRow: {
      display: 'flex',
      justifyContent: 'space-between',
      gap: '10px',
      marginBottom: '10px',
    },
    detailLabel: {
      color: colors.textoSecundario,
      fontSize: '13px',
      fontWeight: '600',
    },
    detailValue: {
      color: colors.azulMarino,
      fontSize: '13px',
      fontWeight: '700',
      textAlign: 'right',
    },
    whatsappButton: {
      backgroundColor: colors.amarilloMostaza,
      color: colors.azulMarino,
      border: 'none',
      padding: '14px',
      width: '100%',
      borderRadius: '12px',
      fontSize: '16px',
      fontWeight: '700',
      cursor: 'pointer',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: '8px',
      textDecoration: 'none',
      boxSizing: 'border-box',
      marginBottom: '12px',
    },
    secondaryButton: {
      backgroundColor: 'transparent',
      color: colors.azulOceano,
      border: `1px solid ${colors.azulOceano}`,
      padding: '13px',
      width: '100%',
      borderRadius: '12px',
      fontSize: '14px',
      fontWeight: '700',
      cursor: 'pointer',
    },
  };

  if (!viaje) {
    return (
      <div className="app-screen" style={styles.container}>
        <div style={styles.mobileWrapper}>
          <PageHeader title="Tu viaje" subtitle="Comparte el camino con la comunidad UCN." />
        <div className="detail-card" style={styles.successCard}>
            <h1 style={styles.title}>Sin reserva reciente</h1>
            <p style={styles.subtitle}>
              Explora los viajes disponibles o revisa tus reservas activas.
            </p>
            <button
              type="button"
              style={styles.secondaryButton}
              onClick={() => navigate('/mis-viajes')}
            >
              Ver mis reservas
            </button>
          </div>
        </div>
        <BottomNav />
      </div>
    );
  }

  const desglose = calcularDesgloseViaje(viaje.aporte, 1);
  const mensaje = `Hola ${viaje.conductorNombre}, reservé un cupo en RutaUCN para tu viaje hacia ${viaje.destino} a las ${viaje.hora?.slice(0, 5)} hrs. ¿Nos vemos en ${viaje.punto_encuentro}?`;
  const urlWhatsApp = crearEnlaceWhatsApp(viaje.conductorTelefono, mensaje);

  return (
    <div className="app-screen" style={styles.container}>
      <div style={styles.mobileWrapper}>
        <PageHeader title="Tu viaje" subtitle="Comparte el camino con la comunidad UCN." />
        <div className="detail-card" style={styles.successCard}>
          <div style={styles.iconContainer}>
            <span style={styles.checkIcon}>✓</span>
          </div>

          <h1 style={styles.title}>¡Match logrado!</h1>
          <p style={styles.subtitle}>
            Tu asiento hacia <strong>{viaje.destino}</strong> ha sido reservado exitosamente.
          </p>

          <TripRoute origen={viaje.origen} destino={viaje.destino} />
          <div style={styles.detailsBox}>
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>Conductor</span>
              <StudentLink id={viaje.conductorId} nombre={viaje.conductorNombre} />
            </div>
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>Salida</span>
              <span style={styles.detailValue}>{viaje.hora} hrs</span>
            </div>
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>Punto de encuentro</span>
              <span style={styles.detailValue}>{viaje.punto_encuentro}</span>
            </div>
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>Aporte al conductor</span>
              <span style={styles.detailValue}>{desglose.aporteConductorTexto}</span>
            </div>
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>Tarifa servicio RutaUCN</span>
              <span style={styles.detailValue}>{desglose.tarifaServicioTexto}</span>
            </div>
            <div
              style={{
                ...styles.detailRow,
                marginBottom: 0,
                paddingTop: '10px',
                borderTop: `1px solid ${colors.lineaMenu}`,
              }}
            >
              <span style={{ ...styles.detailLabel, color: colors.azulMarino, fontWeight: '800' }}>
                Total pasajero
              </span>
              <span style={{ ...styles.detailValue, fontSize: '15px' }}>
                {desglose.totalPasajeroTexto}
              </span>
            </div>
          </div>

          {urlWhatsApp ? (
            <a
              href={urlWhatsApp}
              target="_blank"
              rel="noopener noreferrer"
              style={styles.whatsappButton}
            >
              <span>💬</span> Coordinar en WhatsApp
            </a>
          ) : (
            <div
              style={{
                backgroundColor: colors.azulSuave,
                color: colors.azulMarino,
                padding: '10px 12px',
                borderRadius: '10px',
                fontSize: '12px',
                marginBottom: '12px',
              }}
            >
              El conductor no registró WhatsApp. Puedes contactarlo a su correo:{' '}
              <strong>{viaje.conductorCorreo || 'No disponible'}</strong>
            </div>
          )}

          <button
            type="button"
            style={styles.secondaryButton}
            onClick={() => navigate('/mis-viajes')}
          >
            Ir a Mis Reservas
          </button>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default RutaUCNMatch;
