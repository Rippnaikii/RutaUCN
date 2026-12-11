import { colors } from './theme';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from './supabaseClient';
import { useAuth } from './AuthContext';
import { obtenerMensajeError } from './utils/errorMessages';
import { calcularDesgloseViaje, formatearCLP, parsearMontoCLP } from './utils/pricing';
import BottomNav from './components/BottomNav';

const RutaUCNPublish = () => {
  const navigate = useNavigate();
  const { user, perfil, cambiarRol } = useAuth();

  const [origen, setOrigen] = useState('Campus Guayacán UCN');
  const [destino, setDestino] = useState('');
  const [puntoEncuentro, setPuntoEncuentro] = useState('Estacionamientos Ingeniería UCN');
  const [hora, setHora] = useState('18:30');
  const [cupos, setCupos] = useState(3);
  const [aporte, setAporte] = useState('$1.000');
  const [publicando, setPublicando] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const esConductor = perfil?.rol === 'conductor';

  const handlePublicar = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!origen.trim() || !destino.trim() || !hora.trim() || parsearMontoCLP(aporte) <= 0) {
      setErrorMsg('Por favor completa origen, destino, hora y un aporte válido en pesos.');
      return;
    }

    const cuposNum = Number(cupos);
    if (Number.isNaN(cuposNum) || cuposNum < 1 || cuposNum > 4) {
      setErrorMsg('La cantidad de cupos debe estar entre 1 y 4.');
      return;
    }

    if (!user) {
      setErrorMsg('Debes iniciar sesión para publicar una ruta.');
      return;
    }

    try {
      setPublicando(true);

      if (!esConductor) {
        await cambiarRol('conductor');
      }

      const { error: viajeError } = await supabase.from('viajes').insert([
        {
          conductor_id: user.id,
          origen: origen.trim(),
          destino: destino.trim(),
          punto_encuentro: puntoEncuentro.trim() || 'Estacionamientos Ingeniería UCN',
          hora: hora.trim(),
          cupos_totales: cuposNum,
          cupos: cuposNum,
          aporte: formatearCLP(aporte),
          estado: 'activo',
        },
      ]);

      if (viajeError) throw viajeError;

      navigate('/mis-viajes', { state: { tab: 'rutas' } });
    } catch (error) {
      const info = obtenerMensajeError(error, 'publicar el viaje');
      setErrorMsg(`${info.titulo}: ${info.mensaje}`);
    } finally {
      setPublicando(false);
    }
  };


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
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
    },
    header: {
      padding: '22px 20px',
      backgroundColor: colors.azulMarino,
      display: 'flex',
      alignItems: 'center',
      gap: '14px',
    },
    backButton: {
      background: 'none',
      border: 'none',
      fontSize: '22px',
      color: colors.blanco,
      cursor: 'pointer',
      padding: 0,
    },
    headerTitle: {
      fontSize: '19px',
      color: colors.blanco,
      fontWeight: '800',
      margin: 0,
    },
    formContainer: {
      backgroundColor: colors.blanco,
      borderRadius: '0 0 24px 24px',
      padding: '24px 20px 32px 20px',
      boxShadow: '0 -4px 20px rgba(0, 51, 102, 0.04)',
    },
    noticeCard: {
      backgroundColor: colors.azulSuave,
      border: `1px solid ${colors.amarilloMostaza}`,
      borderRadius: '12px',
      padding: '16px',
      marginBottom: '20px',
      color: colors.azulMarino,
      fontSize: '13px',
      lineHeight: '1.45',
    },
    inputGroup: {
      marginBottom: '18px',
    },
    label: {
      display: 'block',
      fontSize: '12px',
      color: colors.textoSecundario,
      textTransform: 'uppercase',
      letterSpacing: '0.8px',
      fontWeight: '700',
      marginBottom: '6px',
    },
    input: {
      width: '100%',
      padding: '13px 14px',
      fontSize: '16px',
      color: colors.azulMarino,
      backgroundColor: colors.blanco,
      border: `1px solid ${colors.bordeInput}`,
      borderRadius: '10px',
      boxSizing: 'border-box',
      outline: 'none',
      fontWeight: '500',
    },
    row: {
      display: 'flex',
      gap: '12px',
      marginBottom: '18px',
    },
    halfInput: {
      flex: 1,
    },
    errorBanner: {
      backgroundColor: colors.rojoFondo,
      color: colors.rojoTexto,
      borderRadius: '10px',
      padding: '10px 12px',
      fontSize: '13px',
      marginBottom: '16px',
    },
    publishButton: {
      backgroundColor: colors.amarilloMostaza,
      color: colors.azulMarino,
      border: 'none',
      padding: '15px',
      width: '100%',
      borderRadius: '12px',
      fontSize: '16px',
      fontWeight: '800',
      cursor: publicando ? 'not-allowed' : 'pointer',
      boxShadow: '0 4px 15px rgba(242, 169, 0, 0.25)',
      opacity: publicando ? 0.7 : 1,
    },
  };

  return (
    <div className="app-screen" style={styles.container}>
      <div style={styles.mobileWrapper}>
        <div style={styles.header}>
          <button aria-label="Volver a viajes" type="button" style={styles.backButton} onClick={() => navigate('/dashboard')}>
            ←
          </button>
          <h1 style={styles.headerTitle}>Publicar nueva ruta</h1>
        </div>

        <div style={styles.formContainer}>
          {!esConductor && (
            <div style={styles.noticeCard}>
              <strong>Actualmente estás en Modo Pasajero.</strong> Al publicar este viaje
              cambiaremos tu cuenta a <strong>Modo Conductor</strong> automáticamente.
            </div>
          )}

          {errorMsg && <div style={styles.errorBanner}>{errorMsg}</div>}

          <form onSubmit={handlePublicar}>
            <div style={styles.inputGroup}>
              <label htmlFor="rutaucnpublish-1" style={styles.label}>Origen</label>
              <input id="rutaucnpublish-1"
                style={styles.input}
                type="text"
                placeholder="Ej: Campus Guayacán UCN"
                value={origen}
                onChange={(e) => setOrigen(e.target.value)}
                required
              />
            </div>

            <div style={styles.inputGroup}>
              <label htmlFor="rutaucnpublish-2" style={styles.label}>Destino Final</label>
              <input id="rutaucnpublish-2"
                style={styles.input}
                type="text"
                placeholder="Ej: Sindempart, La Florida, El Llano..."
                value={destino}
                onChange={(e) => setDestino(e.target.value)}
                required
              />
            </div>

            <div style={styles.inputGroup}>
              <label htmlFor="rutaucnpublish-3" style={styles.label}>Punto de encuentro</label>
              <input id="rutaucnpublish-3"
                style={styles.input}
                type="text"
                placeholder="Ej: Estacionamientos Ingeniería UCN"
                value={puntoEncuentro}
                onChange={(e) => setPuntoEncuentro(e.target.value)}
              />
            </div>

            <div style={styles.row}>
              <div style={styles.halfInput}>
                <label htmlFor="rutaucnpublish-4" style={styles.label}>Hora Salida</label>
                <input id="rutaucnpublish-4"
                  style={styles.input}
                  type="time"
                  value={hora}
                  onChange={(e) => setHora(e.target.value)}
                  required
                />
              </div>
              <div style={styles.halfInput}>
                <label htmlFor="rutaucnpublish-5" style={styles.label}>Cupos (1-4)</label>
                <input id="rutaucnpublish-5"
                  style={styles.input}
                  type="number"
                  min="1"
                  max="4"
                  value={cupos}
                  onChange={(e) => setCupos(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={styles.inputGroup}>
              <label htmlFor="rutaucnpublish-6" style={styles.label}>Aporte sugerido por asiento</label>
              <input id="rutaucnpublish-6"
                style={styles.input}
                type="text"
                inputMode="numeric"
                placeholder="Ej: $1.000"
                value={aporte}
                onChange={(e) => setAporte(e.target.value)}
                onBlur={() => {
                  if (parsearMontoCLP(aporte) > 0) setAporte(formatearCLP(aporte));
                }}
                required
              />
            </div>

            {(() => {
              const desglose = calcularDesgloseViaje(aporte, cupos);
              if (desglose.aporteConductor <= 0) return null;
              return (
                <div
                  style={{
                    backgroundColor: colors.azulSuave,
                    border: `1px solid ${colors.borde}`,
                    borderRadius: '12px',
                    padding: '14px 16px',
                    marginBottom: '20px',
                    fontSize: '13px',
                    color: colors.azulMarino,
                    lineHeight: '1.5',
                  }}
                >
                  <div style={{ fontWeight: '800', marginBottom: '6px' }}>
                    Resumen económico del viaje
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Tu aporte por asiento:</span>
                    <strong>{desglose.aporteConductorTexto}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Tarifa de servicio RutaUCN:</span>
                    <strong>+{desglose.tarifaServicioTexto}</strong>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      borderTop: `1px solid ${colors.borde}`,
                      marginTop: '6px',
                      paddingTop: '6px',
                    }}
                  >
                    <span>Total que paga cada pasajero:</span>
                    <strong>{desglose.totalPasajeroTexto}</strong>
                  </div>
                  <div style={{ fontSize: '12px', color: colors.textoSecundario, marginTop: '6px' }}>
                    Si llenas los {cupos} cupos recuperas{' '}
                    <strong style={{ color: colors.azulMarino }}>{desglose.recuperacionMaximaTexto}</strong>{' '}
                    en bencina.
                  </div>
                </div>
              );
            })()}

            <button type="submit" style={styles.publishButton} disabled={publicando}>
              {publicando ? 'Publicando...' : 'Publicar Viaje'}
            </button>
          </form>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default RutaUCNPublish;
