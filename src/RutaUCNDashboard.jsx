import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from './supabaseClient';
import { useAuth } from './AuthContext';
import { obtenerMensajeError } from './utils/errorMessages';
import BottomNav from './components/BottomNav';

const BLOQUES = [
  { id: 'todos', label: 'Todos' },
  { id: 'manana', label: 'Mañana (<14h)' },
  { id: 'tarde', label: 'Tarde (14-18h)' },
  { id: 'vespertino', label: '18:00-21:00+' },
];

const perteneceABloque = (horaStr = '', bloque) => {
  if (bloque === 'todos') return true;
  const [hStr] = String(horaStr).split(':');
  const h = parseInt(hStr, 10);
  if (Number.isNaN(h)) return true;
  if (bloque === 'manana') return h < 14;
  if (bloque === 'tarde') return h >= 14 && h < 18;
  if (bloque === 'vespertino') return h >= 18;
  return true;
};

const RutaUCNDashboard = () => {
  const navigate = useNavigate();
  const { user, perfil, cambiarRol } = useAuth();

  const [viajes, setViajes] = useState([]);
  const [misReservasIds, setMisReservasIds] = useState(new Set());
  const [cargando, setCargando] = useState(true);
  const [reservandoId, setReservandoId] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [bloque, setBloque] = useState('todos');
  const [soloMisRutas, setSoloMisRutas] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const esConductor = perfil?.rol === 'conductor';

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setErrorMsg('');
    try {
      const { data: viajesData, error: viajesError } = await supabase
        .from('viajes')
        .select(
          'id, origen, destino, punto_encuentro, hora, cupos, cupos_totales, aporte, estado, conductor_id, usuarios ( nombre, correo, telefono, rol )'
        )
        .in('estado', ['activo', 'disponible'])
        .gt('cupos', 0)
        .order('hora', { ascending: true });

      if (viajesError) throw viajesError;

      setViajes(viajesData || []);

      if (user) {
        const { data: reservasData } = await supabase
          .from('reservas')
          .select('viaje_id')
          .eq('pasajero_id', user.id)
          .neq('estado', 'cancelada');

        setMisReservasIds(new Set((reservasData || []).map((r) => r.viaje_id)));
      }
    } catch (err) {
      setErrorMsg(
        'No pudimos cargar los viajes desde Supabase. Verifica que el proyecto no esté pausado y que ejecutaste supabase_schema.sql.'
      );
      console.error('Error cargando viajes:', err.message);
    } finally {
      setCargando(false);
    }
  }, [user]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const viajesFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return viajes.filter((v) => {
      if (soloMisRutas && v.conductor_id !== user?.id) return false;
      if (!perteneceABloque(v.hora, bloque)) return false;
      if (!q) return true;
      const texto = `${v.destino || ''} ${v.origen || ''} ${v.punto_encuentro || ''} ${
        v.usuarios?.nombre || ''
      }`.toLowerCase();
      return texto.includes(q);
    });
  }, [viajes, busqueda, bloque, soloMisRutas, user]);

  const handleReservar = async (viaje) => {
    if (!user) return;
    setErrorMsg('');
    setReservandoId(viaje.id);

    try {
      const { error: rpcError } = await supabase.rpc('reservar_viaje', {
        p_viaje_id: viaje.id,
      });

      if (rpcError) throw rpcError;

      const matchPayload = {
        id: viaje.id,
        origen: viaje.origen || 'Campus Guayacán UCN',
        destino: viaje.destino,
        hora: viaje.hora,
        aporte: viaje.aporte,
        punto_encuentro: viaje.punto_encuentro || 'Estacionamientos Ingeniería UCN',
        conductorNombre:
          viaje.usuarios?.nombre ||
          viaje.usuarios?.correo?.split('@')[0] ||
          'Conductor UCN',
        conductorCorreo: viaje.usuarios?.correo || '',
        conductorTelefono: viaje.usuarios?.telefono || '',
      };

      sessionStorage.setItem('rutaucn_ultimo_match', JSON.stringify(matchPayload));
      navigate('/match', { state: { viaje: matchPayload } });
    } catch (err) {
      const info = obtenerMensajeError(err, 'reservar el cupo');
      setErrorMsg(`${info.titulo}: ${info.mensaje}`);
    } finally {
      setReservandoId(null);
    }
  };

  const handleToggleRolRapido = async () => {
    try {
      const nuevo = esConductor ? 'pasajero' : 'conductor';
      await cambiarRol(nuevo);
      if (nuevo === 'pasajero') setSoloMisRutas(false);
    } catch (err) {
      setErrorMsg(err.message || 'No se pudo cambiar el rol.');
    }
  };

  const colors = {
    azulMarino: '#003366',
    amarilloMostaza: '#F2A900',
    blanco: '#FFFFFF',
    fondoGris: '#F8FAFC',
    textoSecundario: '#64748B',
    lineaMenu: '#E2E8F0',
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
      maxWidth: '420px',
      backgroundColor: colors.fondoGris,
      minHeight: '100vh',
      position: 'relative',
    },
    header: {
      padding: '28px 20px 18px 20px',
      backgroundColor: colors.blanco,
      borderBottom: `1px solid ${colors.lineaMenu}`,
    },
    topRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '10px',
      gap: '8px',
    },
    greeting: {
      fontSize: '13px',
      color: colors.textoSecundario,
      margin: 0,
      fontWeight: '600',
    },
    rolePill: {
      border: `1px solid ${colors.amarilloMostaza}`,
      backgroundColor: 'rgba(242, 169, 0, 0.14)',
      color: colors.azulMarino,
      borderRadius: '999px',
      padding: '5px 10px',
      fontSize: '12px',
      fontWeight: '700',
      cursor: 'pointer',
      whiteSpace: 'nowrap',
    },
    title: {
      fontSize: '24px',
      color: colors.azulMarino,
      fontWeight: '800',
      margin: '0 0 14px 0',
      letterSpacing: '-0.4px',
    },
    searchInput: {
      width: '100%',
      padding: '11px 14px',
      borderRadius: '10px',
      border: `1px solid ${colors.lineaMenu}`,
      backgroundColor: colors.fondoGris,
      fontSize: '14px',
      color: colors.azulMarino,
      boxSizing: 'border-box',
      outline: 'none',
      marginBottom: '12px',
    },
    chipsRow: {
      display: 'flex',
      gap: '8px',
      overflowX: 'auto',
      paddingBottom: '2px',
    },
    chip: (activo) => ({
      border: 'none',
      borderRadius: '999px',
      padding: '7px 12px',
      fontSize: '12px',
      fontWeight: '700',
      cursor: 'pointer',
      whiteSpace: 'nowrap',
      backgroundColor: activo ? colors.azulMarino : '#EEF2F6',
      color: activo ? colors.blanco : colors.azulMarino,
    }),
    feedContainer: {
      padding: '18px 20px',
    },
    sectionHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '14px',
    },
    sectionTitle: {
      fontSize: '12px',
      color: colors.textoSecundario,
      textTransform: 'uppercase',
      letterSpacing: '1.2px',
      fontWeight: '700',
    },
    refreshBtn: {
      background: 'none',
      border: 'none',
      color: colors.azulMarino,
      fontSize: '12px',
      fontWeight: '700',
      cursor: 'pointer',
      padding: 0,
    },
    errorBanner: {
      backgroundColor: '#FEF2F2',
      color: '#B91C1C',
      borderRadius: '10px',
      padding: '12px',
      fontSize: '13px',
      marginBottom: '14px',
      lineHeight: '1.4',
    },
    emptyBox: {
      backgroundColor: colors.blanco,
      borderRadius: '16px',
      padding: '28px 20px',
      textAlign: 'center',
      border: `1px solid ${colors.lineaMenu}`,
    },
    card: {
      backgroundColor: colors.blanco,
      borderRadius: '16px',
      padding: '20px',
      marginBottom: '14px',
      boxShadow: '0 6px 20px rgba(0, 51, 102, 0.05)',
      position: 'relative',
      overflow: 'hidden',
      border: `1px solid ${colors.lineaMenu}`,
    },
    cardBorder: {
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
      width: '4px',
      backgroundColor: colors.amarilloMostaza,
    },
    timeText: {
      fontSize: '13px',
      color: '#B77900',
      fontWeight: '700',
      marginBottom: '6px',
      display: 'block',
    },
    destination: {
      fontSize: '21px',
      fontWeight: '800',
      color: colors.azulMarino,
      margin: '0 0 4px 0',
      lineHeight: '1.2',
    },
    routeSub: {
      fontSize: '12px',
      color: colors.textoSecundario,
      margin: '0 0 14px 0',
    },
    metaContainer: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      borderTop: `1px solid ${colors.lineaMenu}`,
      paddingTop: '14px',
      gap: '12px',
    },
    metaLabel: {
      fontSize: '11px',
      color: colors.textoSecundario,
      textTransform: 'uppercase',
      letterSpacing: '0.4px',
      display: 'block',
    },
    metaValue: {
      fontSize: '14px',
      color: colors.azulMarino,
      fontWeight: '700',
    },
    reserveButton: (disabled) => ({
      backgroundColor: disabled ? '#CBD5E1' : colors.azulMarino,
      color: disabled ? '#475569' : colors.blanco,
      border: 'none',
      padding: '10px 16px',
      borderRadius: '10px',
      fontWeight: '700',
      cursor: disabled ? 'default' : 'pointer',
      fontSize: '13px',
      whiteSpace: 'nowrap',
    }),
    ctaConductor: {
      backgroundColor: colors.amarilloMostaza,
      color: colors.azulMarino,
      border: 'none',
      padding: '12px 16px',
      borderRadius: '10px',
      fontWeight: '800',
      fontSize: '14px',
      cursor: 'pointer',
      marginTop: '12px',
    },
  };

  const primerNombre = (perfil?.nombre || perfil?.correo?.split('@')[0] || 'Estudiante').split(' ')[0];

  return (
    <div style={styles.container}>
      <div style={styles.mobileWrapper}>
        <div style={styles.header}>
          <div style={styles.topRow}>
            <p style={styles.greeting}>Hola, {primerNombre}</p>
            <button
              type="button"
              style={styles.rolePill}
              onClick={handleToggleRolRapido}
              title="Toca para cambiar entre modo Pasajero y Conductor"
            >
              {esConductor ? '🚘 Modo Conductor' : '🎒 Modo Pasajero'} ⇄
            </button>
          </div>

          <h1 style={styles.title}>
            {esConductor ? 'Rutas activas en la UCN' : '¿Hacia dónde vamos hoy?'}
          </h1>

          <input
            style={styles.searchInput}
            type="search"
            placeholder="Buscar sector, destino o punto de encuentro..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />

          <div style={styles.chipsRow}>
            {BLOQUES.map((b) => (
              <button
                key={b.id}
                type="button"
                style={styles.chip(bloque === b.id)}
                onClick={() => setBloque(b.id)}
              >
                {b.label}
              </button>
            ))}
            {esConductor && (
              <button
                type="button"
                style={styles.chip(soloMisRutas)}
                onClick={() => setSoloMisRutas((prev) => !prev)}
              >
                Solo mis rutas
              </button>
            )}
          </div>
        </div>

        <div style={styles.feedContainer}>
          <div style={styles.sectionHeader}>
            <span style={styles.sectionTitle}>
              {cargando
                ? 'Cargando salidas...'
                : `${viajesFiltrados.length} salida${viajesFiltrados.length === 1 ? '' : 's'} disponible${
                    viajesFiltrados.length === 1 ? '' : 's'
                  }`}
            </span>
            <button type="button" style={styles.refreshBtn} onClick={cargarDatos}>
              ↻ Actualizar
            </button>
          </div>

          {errorMsg && <div style={styles.errorBanner}>{errorMsg}</div>}

          {!cargando && viajesFiltrados.length === 0 ? (
            <div style={styles.emptyBox}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>🚗</div>
              <p style={{ color: colors.azulMarino, fontWeight: '700', margin: '0 0 6px 0' }}>
                No hay viajes publicados con ese filtro
              </p>
              <p style={{ color: colors.textoSecundario, fontSize: '13px', margin: 0 }}>
                {esConductor
                  ? 'Sé el primero en publicar una salida desde el campus.'
                  : 'Prueba quitando el filtro o cambia a Modo Conductor si vienes en auto.'}
              </p>
              {esConductor && (
                <button
                  type="button"
                  style={styles.ctaConductor}
                  onClick={() => navigate('/publicar')}
                >
                  + Publicar nueva ruta
                </button>
              )}
            </div>
          ) : (
            viajesFiltrados.map((viaje, index) => {
              const esMiViaje = viaje.conductor_id === user?.id;
              const yaReservado = misReservasIds.has(viaje.id);
              const nombreConductor =
                viaje.usuarios?.nombre ||
                viaje.usuarios?.correo?.split('@')[0] ||
                'Conductor UCN';

              return (
                <div key={viaje.id} style={styles.card}>
                  {index === 0 && <div style={styles.cardBorder} />}

                  <span style={styles.timeText}>
                    Salida {viaje.hora} hrs • {viaje.origen || 'Campus UCN'}
                  </span>
                  <h2 style={styles.destination}>{viaje.destino}</h2>
                  <p style={styles.routeSub}>
                    📍 {viaje.punto_encuentro || 'Estacionamientos Ingeniería UCN'}
                  </p>

                  <div style={styles.metaContainer}>
                    <div>
                      <span style={styles.metaLabel}>Conductor</span>
                      <span style={styles.metaValue}>{nombreConductor}</span>
                      <div style={{ marginTop: '6px' }}>
                        <span style={styles.metaLabel}>Disponibilidad y aporte</span>
                        <span style={styles.metaValue}>
                          {viaje.cupos} {viaje.cupos === 1 ? 'cupo' : 'cupos'} • {viaje.aporte}
                        </span>
                      </div>
                    </div>

                    {esMiViaje ? (
                      <button
                        type="button"
                        style={styles.reserveButton(false)}
                        onClick={() => navigate('/mis-viajes')}
                      >
                        Ver reservas
                      </button>
                    ) : yaReservado ? (
                      <button
                        type="button"
                        style={styles.reserveButton(false)}
                        onClick={() => navigate('/mis-viajes')}
                      >
                        Ya reservado ✓
                      </button>
                    ) : (
                      <button
                        type="button"
                        style={styles.reserveButton(reservandoId === viaje.id)}
                        disabled={reservandoId === viaje.id}
                        onClick={() => handleReservar(viaje)}
                      >
                        {reservandoId === viaje.id ? 'Reservando...' : 'Reservar'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default RutaUCNDashboard;
