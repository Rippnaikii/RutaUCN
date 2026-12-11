import { StudentLink } from './components/StudentIdentity';
import PageHeader from './components/PageHeader';
import TripRoute from './components/TripRoute';
import { colors } from './theme';
import { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from './supabaseClient';
import { useAuth } from './AuthContext';
import { crearEnlaceWhatsApp } from './utils/whatsapp';
import { calcularDesgloseViaje, formatearCLP, parsearMontoCLP, TARIFA_SERVICIO_CLP } from './utils/pricing';
import BottomNav from './components/BottomNav';

const RutaUCNMyTrips = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, perfil } = useAuth();

  const tabInicial =
    location.state?.tab || (perfil?.rol === 'conductor' ? 'rutas' : 'reservas');
  const [tab, setTab] = useState(tabInicial);
  const [misReservas, setMisReservas] = useState([]);
  const [misRutas, setMisRutas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const cargarTodo = useCallback(async () => {
    if (!user) return;
    setCargando(true);
    setErrorMsg('');
    try {
      const [resReservas, resRutas] = await Promise.all([
        supabase
          .from('reservas')
          .select(
            `
            id,
            estado,
            created_at,
            viaje:viajes (
              id,
              origen,
              destino,
              punto_encuentro,
              hora,
              aporte,
              estado,
              conductor:usuarios ( id, nombre, correo, telefono )
            )
          `
          )
          .eq('pasajero_id', user.id)
          .order('created_at', { ascending: false }),

        supabase
          .from('viajes')
          .select(
            `
            id,
            origen,
            destino,
            punto_encuentro,
            hora,
            cupos,
            cupos_totales,
            aporte,
            estado,
            created_at,
            reservas (
              id,
              estado,
              pasajero:usuarios ( id, nombre, correo, telefono )
            )
          `
          )
          .eq('conductor_id', user.id)
          .order('created_at', { ascending: false }),
      ]);

      if (resReservas.error) throw resReservas.error;
      if (resRutas.error) throw resRutas.error;

      setMisReservas(resReservas.data || []);
      setMisRutas(resRutas.data || []);
    } catch (err) {
      setErrorMsg(err.message || 'Error al cargar tus viajes y reservas.');
    } finally {
      setCargando(false);
    }
  }, [user]);

  useEffect(() => {
    cargarTodo();
  }, [cargarTodo]);

  const handleCancelarReserva = async (reservaId) => {
    try {
      const { error } = await supabase.rpc('cancelar_reserva', {
        p_reserva_id: reservaId,
      });
      if (error) throw error;
      await cargarTodo();
    } catch (err) {
      setErrorMsg(err.message || 'No se pudo cancelar la reserva.');
    }
  };

  const handleCambiarEstadoViaje = async (viajeId, nuevoEstado) => {
    try {
      const { error } = await supabase
        .from('viajes')
        .update({ estado: nuevoEstado })
        .eq('id', viajeId);
      if (error) throw error;
      await cargarTodo();
    } catch (err) {
      setErrorMsg(err.message || 'No se pudo actualizar el estado del viaje.');
    }
  };


  const badgeEstilo = (estado) => {
    if (estado === 'finalizado' || estado === 'finalizada')
      return { backgroundColor: colors.verdeFondo, color: colors.verdeTexto };
    if (estado === 'cancelada' || estado === 'cancelado')
      return { backgroundColor: colors.rojoFondo, color: colors.rojoTexto };
    if (estado === 'lleno')
      return { backgroundColor: colors.azulSuave, color: colors.azulMarino };
    return { backgroundColor: colors.azulSuave, color: colors.azulOceano };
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
      padding: '24px 20px',
      boxSizing: 'border-box',
    },
    title: {
      fontSize: '24px',
      fontWeight: '800',
      color: colors.azulMarino,
      margin: '0 0 14px 0',
    },
    tabs: {
      display: 'flex',
      backgroundColor: colors.azulSuave,
      borderRadius: '12px',
      padding: '4px',
      marginBottom: '18px',
    },
    tabBtn: (activo) => ({
      flex: 1,
      border: 'none',
      borderRadius: '8px',
      padding: '10px',
      fontSize: '13px',
      fontWeight: '700',
      cursor: 'pointer',
      backgroundColor: activo ? colors.azulOceano : 'transparent',
      color: activo ? colors.blanco : colors.azulMarino,
    }),
    card: {
      backgroundColor: colors.blanco,
      borderRadius: '16px',
      padding: '18px',
      marginBottom: '14px',
      border: `1px solid ${colors.borde}`,
    },
    badge: (estado) => ({
      ...badgeEstilo(estado),
      fontSize: '11px',
      fontWeight: '700',
      textTransform: 'uppercase',
      padding: '4px 8px',
      borderRadius: '999px',
      display: 'inline-block',
    }),
    waLink: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      backgroundColor: colors.azulOceano,
      color: colors.blanco,
      textDecoration: 'none',
      padding: '8px 12px',
      borderRadius: '8px',
      fontSize: '12px',
      fontWeight: '700',
    },
    btnSec: {
      backgroundColor: colors.azulSuave,
      color: colors.azulMarino,
      border: 'none',
      padding: '8px 12px',
      borderRadius: '8px',
      fontSize: '12px',
      fontWeight: '700',
      cursor: 'pointer',
    },
    btnDanger: {
      backgroundColor: colors.rojoFondo,
      color: colors.rojoTexto,
      border: 'none',
      padding: '8px 12px',
      borderRadius: '8px',
      fontSize: '12px',
      fontWeight: '700',
      cursor: 'pointer',
    },
  };

  return (
    <div className="app-screen" style={styles.container}>
      <div style={styles.mobileWrapper}>
        <PageHeader title="Mi actividad" subtitle="Tus próximos encuentros empiezan aquí." />

        <div style={styles.tabs}>
          <button
            type="button"
            aria-pressed={tab === 'reservas'} style={styles.tabBtn(tab === 'reservas')}
            onClick={() => setTab('reservas')}
          >
            🎒 Mis Reservas ({misReservas.length})
          </button>
          <button
            type="button"
            aria-pressed={tab === 'rutas'} style={styles.tabBtn(tab === 'rutas')}
            onClick={() => setTab('rutas')}
          >
            🚘 Mis Rutas ({misRutas.length})
          </button>
        </div>

        {errorMsg && (
          <div
            style={{
              backgroundColor: colors.rojoFondo,
              color: colors.rojoTexto,
              padding: '10px 12px',
              borderRadius: '10px',
              fontSize: '13px',
              marginBottom: '14px',
            }}
          >
            {errorMsg}
          </div>
        )}

        {cargando ? (
          <p style={{ color: colors.textoSecundario, fontSize: '14px' }}>Cargando...</p>
        ) : tab === 'reservas' ? (
          misReservas.length === 0 ? (
            <div style={{ ...styles.card, textAlign: 'center', padding: '28px 18px' }}>
              <p style={{ color: colors.azulMarino, fontWeight: '700', margin: '0 0 8px 0' }}>
                Aún no tienes reservas
              </p>
              <button
                type="button"
                style={{
                  backgroundColor: colors.amarilloMostaza,
                  color: colors.azulMarino,
                  border: 'none',
                  padding: '10px 16px',
                  borderRadius: '10px',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
                onClick={() => navigate('/dashboard')}
              >
                Explorar viajes disponibles
              </button>
            </div>
          ) : (
            misReservas.map((r) => {
              const v = r.viaje;
              if (!v) return null;
              const conductorNombre =
                v.conductor?.nombre || v.conductor?.correo?.split('@')[0] || 'Conductor UCN';
              const waUrl = crearEnlaceWhatsApp(
                v.conductor?.telefono,
                `Hola ${conductorNombre}, reservé un cupo en RutaUCN para tu viaje a ${v.destino} (${v.hora} hrs).`
              );

              return (
                <div key={r.id} style={styles.card}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '8px',
                    }}
                  >
                    <span style={{ fontSize: '12px', fontWeight: '700', color: colors.azulMarino }}>
                      {v.hora} hrs • {calcularDesgloseViaje(v.aporte).totalPasajeroTexto} total ({formatearCLP(v.aporte)} + {formatearCLP(TARIFA_SERVICIO_CLP)} serv.)
                    </span>
                    <span style={styles.badge(r.estado)}>{r.estado}</span>
                  </div>

                  <TripRoute origen={v.origen} destino={v.destino} />
                  <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: colors.textoSecundario }}>
                    Conductor: <StudentLink id={v.conductor?.id} nombre={v.conductor?.nombre} /> • 📍 {v.punto_encuentro}
                  </p>

                  {r.estado !== 'cancelada' && (
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={styles.waLink}
                        >
                          💬 WhatsApp Conductor
                        </a>
                      )}
                      <button
                        type="button"
                        style={styles.btnDanger}
                        onClick={() => handleCancelarReserva(r.id)}
                      >
                        Cancelar cupo
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )
        ) : misRutas.length === 0 ? (
          <div style={{ ...styles.card, textAlign: 'center', padding: '28px 18px' }}>
            <p style={{ color: colors.azulMarino, fontWeight: '700', margin: '0 0 8px 0' }}>
              No has publicado rutas todavía
            </p>
            <button
              type="button"
              style={{
                backgroundColor: colors.amarilloMostaza,
                color: colors.azulMarino,
                border: 'none',
                padding: '10px 16px',
                borderRadius: '10px',
                fontWeight: '800',
                cursor: 'pointer',
              }}
              onClick={() => navigate('/publicar')}
            >
              + Publicar mi primera ruta
            </button>
          </div>
        ) : (
          <>
            {(() => {
              let totalPasajeros = 0;
              let bencinaRecuperada = 0;
              let comisionRutaUCN = 0;

              misRutas.forEach((ruta) => {
                if (ruta.estado === 'cancelado') return;
                const confirmados = (ruta.reservas || []).filter(
                  (res) => res.estado !== 'cancelada'
                ).length;
                totalPasajeros += confirmados;
                bencinaRecuperada += parsearMontoCLP(ruta.aporte) * confirmados;
                comisionRutaUCN += TARIFA_SERVICIO_CLP * confirmados;
              });

              return (
                <div
                  style={{
                    ...styles.card,
                    backgroundColor: colors.azulMarino,
                    color: colors.blanco,
                    border: 'none',
                  }}
                >
                  <div
                    style={{
                      fontSize: '11px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.8px',
                      opacity: 0.85,
                      fontWeight: '700',
                      marginBottom: '10px',
                    }}
                  >
                    Resumen económico de tus rutas
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: '10px',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '11px', opacity: 0.8 }}>Bencina recup.</div>
                      <div style={{ fontSize: '18px', fontWeight: '800', color: colors.amarilloMostaza }}>
                        {formatearCLP(bencinaRecuperada)}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', opacity: 0.8 }}>Pasajeros</div>
                      <div style={{ fontSize: '18px', fontWeight: '800' }}>{totalPasajeros}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', opacity: 0.8 }}>Serv. RutaUCN</div>
                      <div style={{ fontSize: '18px', fontWeight: '800' }}>
                        {formatearCLP(comisionRutaUCN)}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {misRutas.map((ruta) => {
            const reservasActivas = (ruta.reservas || []).filter(
              (res) => res.estado !== 'cancelada'
            );

            return (
              <div key={ruta.id} style={styles.card}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '6px',
                  }}
                >
                  <span style={{ fontSize: '12px', fontWeight: '700', color: colors.azulMarino }}>
                    {ruta.hora} hrs • {formatearCLP(ruta.aporte)} (+{formatearCLP(TARIFA_SERVICIO_CLP)} serv.)
                  </span>
                  <span style={styles.badge(ruta.estado)}>{ruta.estado}</span>
                </div>

                <TripRoute origen={ruta.origen} destino={ruta.destino} />
                <p style={{ margin: '0 0 12px 0', fontSize: '12px', color: colors.textoSecundario }}>
                  Cupos disponibles: <strong>{ruta.cupos}</strong> • 📍 {ruta.punto_encuentro}
                </p>

                <div
                  style={{
                    backgroundColor: colors.fondoGris,
                    borderRadius: '10px',
                    padding: '10px 12px',
                    marginBottom: '12px',
                  }}
                >
                  <div
                    style={{
                      fontSize: '11px',
                      fontWeight: '700',
                      color: colors.textoSecundario,
                      textTransform: 'uppercase',
                      marginBottom: '6px',
                    }}
                  >
                    Pasajeros confirmados ({reservasActivas.length})
                  </div>

                  {reservasActivas.length === 0 ? (
                    <span style={{ fontSize: '12px', color: colors.textoSecundario }}>
                      Aún sin reservas. Comparte el enlace de RutaUCN.
                    </span>
                  ) : (
                    reservasActivas.map((res) => {
                      const pNombre =
                        res.pasajero?.nombre ||
                        res.pasajero?.correo?.split('@')[0] ||
                        'Pasajero UCN';
                      const waPasajero = crearEnlaceWhatsApp(
                        res.pasajero?.telefono,
                        `Hola ${pNombre}, soy tu conductor de RutaUCN para el viaje hacia ${ruta.destino} a las ${ruta.hora} hrs.`
                      );
                      return (
                        <div
                          key={res.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '6px 0',
                            borderTop: `1px solid ${colors.borde}`,
                            gap: '8px',
                          }}
                        >
                          <div style={{ fontSize: '13px', color: colors.azulMarino, fontWeight: '600' }}>
                            <StudentLink id={res.pasajero?.id} nombre={res.pasajero?.nombre} />
                          </div>
                          {waPasajero && (
                            <a
                              href={waPasajero}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={styles.waLink}
                            >
                              💬 WhatsApp
                            </a>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                {(ruta.estado === 'activo' || ruta.estado === 'lleno') && (
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      style={styles.btnSec}
                      onClick={() => handleCambiarEstadoViaje(ruta.id, 'finalizado')}
                    >
                      ✓ Marcar finalizado
                    </button>
                    <button
                      type="button"
                      style={styles.btnDanger}
                      onClick={() => handleCambiarEstadoViaje(ruta.id, 'cancelado')}
                    >
                      Cancelar ruta
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
};

export default RutaUCNMyTrips;
