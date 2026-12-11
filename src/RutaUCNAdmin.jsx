import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from './supabaseClient';
import { useAuth } from './AuthContext';
import { colors } from './theme';
import { formatearCLP } from './utils/pricing';
import PageHeader from './components/PageHeader';
import BottomNav from './components/BottomNav';

export const ADMIN_EMAILS = ['demian.catalan@alumnos.ucn.cl'];

export const esAdminCorreo = (correo = '') =>
  ADMIN_EMAILS.includes(String(correo).trim().toLowerCase());

export default function RutaUCNAdmin() {
  const navigate = useNavigate();
  const { user, perfil } = useAuth();
  const correoActivo = perfil?.correo || user?.email || '';
  const autorizado = esAdminCorreo(correoActivo);

  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todas');

  const cargarMetricas = useCallback(async () => {
    if (!autorizado) return;
    setCargando(true);
    setErrorMsg('');
    try {
      const { data, error } = await supabase.rpc('obtener_metricas_admin');
      if (error) throw error;
      setDatos(data);
    } catch (err) {
      setErrorMsg(err.message || 'No se pudieron cargar las métricas de administrador.');
    } finally {
      setCargando(false);
    }
  }, [autorizado]);

  useEffect(() => {
    if (!autorizado) {
      navigate('/dashboard', { replace: true });
      return;
    }
    cargarMetricas();
  }, [autorizado, cargarMetricas, navigate]);

  if (!autorizado) return null;

  const resumen = datos?.resumen || {};
  const rutas = datos?.rutas || [];
  const rutasFiltradas = rutas.filter((r) => {
    if (filtroEstado === 'finalizadas') return r.estado === 'finalizado';
    if (filtroEstado === 'activas') return ['activo', 'disponible', 'lleno'].includes(r.estado);
    return true;
  });

  const tasaOcupacion =
    resumen.cupos_totales_ofertados > 0
      ? Math.round((resumen.total_reservas_vigentes / resumen.cupos_totales_ofertados) * 100)
      : 0;

  const totalAcumulado = (resumen.ingresos_finalizados || 0) + (resumen.ingresos_en_curso || 0);

  const badgeEstado = (estado) => {
    if (estado === 'finalizado')
      return { backgroundColor: colors.verdeFondo, color: colors.verdeTexto };
    if (estado === 'cancelado')
      return { backgroundColor: colors.rojoFondo, color: colors.rojoTexto };
    return { backgroundColor: colors.azulSuave, color: colors.azulMarino };
  };

  return (
    <div
      className="app-screen"
      style={{
        backgroundColor: colors.fondoGris,
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingBottom: '88px',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ width: '100%', maxWidth: '680px', padding: '24px 20px', boxSizing: 'border-box' }}>
        <PageHeader
          title="Panel Admin • Ingresos"
          subtitle="Métricas en tiempo real de RutaUCN ($200 por asiento reservado)."
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <button
            type="button"
            onClick={() => navigate('/perfil')}
            style={{
              background: 'none',
              border: 'none',
              color: colors.azulOceano,
              fontWeight: '700',
              fontSize: '13px',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            ← Volver a Perfil
          </button>
          <button
            type="button"
            onClick={cargarMetricas}
            style={{
              background: 'none',
              border: 'none',
              color: colors.azulOceano,
              fontWeight: '700',
              fontSize: '13px',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            ↻ Actualizar datos
          </button>
        </div>

        {errorMsg && (
          <div
            role="alert"
            style={{
              backgroundColor: colors.rojoFondo,
              color: colors.rojoTexto,
              borderRadius: '12px',
              padding: '12px',
              fontSize: '13px',
              marginBottom: '16px',
            }}
          >
            {errorMsg}
          </div>
        )}

        {cargando ? (
          <p style={{ color: colors.textoSecundario, fontSize: '14px' }}>Cargando métricas...</p>
        ) : (
          <>
            {/* Tarjeta principal de ingresos */}
            <section
              style={{
                backgroundColor: colors.azulMarino,
                color: colors.blanco,
                borderRadius: '18px',
                padding: '20px',
                marginBottom: '16px',
              }}
            >
              <div
                style={{
                  fontSize: '11px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.8px',
                  opacity: 0.85,
                  fontWeight: '700',
                  marginBottom: '12px',
                }}
              >
                Ingresos de la plataforma (Tarifa fija {formatearCLP(resumen.tarifa_por_asiento || 200)}/asiento)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '11px', opacity: 0.8 }}>Finalizados</div>
                  <div style={{ fontSize: '22px', fontWeight: '800', color: colors.amarilloMostaza }}>
                    {formatearCLP(resumen.ingresos_finalizados || 0)}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', opacity: 0.8 }}>En curso</div>
                  <div style={{ fontSize: '22px', fontWeight: '800' }}>
                    {formatearCLP(resumen.ingresos_en_curso || 0)}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', opacity: 0.8 }}>Total acum.</div>
                  <div style={{ fontSize: '22px', fontWeight: '800' }}>
                    {formatearCLP(totalAcumulado)}
                  </div>
                </div>
              </div>
            </section>

            {/* KPIs de tracción */}
            <section
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '12px',
                marginBottom: '18px',
              }}
            >
              <div
                style={{
                  backgroundColor: colors.blanco,
                  border: `1px solid ${colors.borde}`,
                  borderRadius: '14px',
                  padding: '14px',
                }}
              >
                <div style={{ fontSize: '11px', color: colors.textoSecundario, fontWeight: '700' }}>
                  USUARIOS UCN VERIFICADOS
                </div>
                <div style={{ fontSize: '22px', fontWeight: '800', color: colors.azulMarino }}>
                  {resumen.total_usuarios || 0}
                </div>
                <div style={{ fontSize: '12px', color: colors.textoSecundario }}>
                  {resumen.total_conductores || 0} conductores • {resumen.total_pasajeros || 0} pasajeros
                </div>
              </div>

              <div
                style={{
                  backgroundColor: colors.blanco,
                  border: `1px solid ${colors.borde}`,
                  borderRadius: '14px',
                  padding: '14px',
                }}
              >
                <div style={{ fontSize: '11px', color: colors.textoSecundario, fontWeight: '700' }}>
                  RESERVAS Y OCUPACIÓN
                </div>
                <div style={{ fontSize: '22px', fontWeight: '800', color: colors.azulMarino }}>
                  {resumen.total_reservas_vigentes || 0} ({tasaOcupacion}%)
                </div>
                <div style={{ fontSize: '12px', color: colors.textoSecundario }}>
                  {resumen.viajes_finalizados || 0} rutas finalizadas • {resumen.viajes_activos || 0} activas
                </div>
              </div>
            </section>

            {/* Filtros de rutas */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
              {[
                { id: 'todas', label: `Todas (${rutas.length})` },
                { id: 'finalizadas', label: `Finalizadas (${resumen.viajes_finalizados || 0})` },
                { id: 'activas', label: `Activas/Llenas (${resumen.viajes_activos || 0})` },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFiltroEstado(f.id)}
                  style={{
                    border: 'none',
                    borderRadius: '999px',
                    padding: '7px 14px',
                    fontSize: '12px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    backgroundColor: filtroEstado === f.id ? colors.azulOceano : colors.azulSuave,
                    color: filtroEstado === f.id ? colors.blanco : colors.azulMarino,
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Desglose por ruta */}
            {rutasFiltradas.length === 0 ? (
              <div
                style={{
                  backgroundColor: colors.blanco,
                  border: `1px solid ${colors.borde}`,
                  borderRadius: '14px',
                  padding: '20px',
                  textAlign: 'center',
                  color: colors.textoSecundario,
                  fontSize: '13px',
                }}
              >
                No hay rutas en esta categoría todavía.
              </div>
            ) : (
              rutasFiltradas.map((r) => (
                <article
                  key={r.id}
                  style={{
                    backgroundColor: colors.blanco,
                    border: `1px solid ${colors.borde}`,
                    borderRadius: '14px',
                    padding: '16px',
                    marginBottom: '12px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '8px',
                      marginBottom: '6px',
                    }}
                  >
                    <strong style={{ color: colors.azulMarino, fontSize: '15px' }}>
                      {r.destino} ({String(r.hora || '').slice(0, 5)} hrs)
                    </strong>
                    <span
                      style={{
                        ...badgeEstado(r.estado),
                        fontSize: '11px',
                        fontWeight: '700',
                        textTransform: 'uppercase',
                        padding: '3px 8px',
                        borderRadius: '999px',
                      }}
                    >
                      {r.estado}
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: colors.textoSecundario, marginBottom: '10px' }}>
                    Conductor: <strong>{r.conductor}</strong> • Pasajeros: <strong>{r.pasajeros_confirmados}/{r.cupos_totales}</strong>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      borderTop: `1px solid ${colors.borde}`,
                      paddingTop: '8px',
                      fontSize: '13px',
                    }}
                  >
                    <span style={{ color: colors.textoSecundario }}>
                      Bencina movida: <strong style={{ color: colors.azulMarino }}>{formatearCLP(r.bencina_conductor)}</strong>
                    </span>
                    <span style={{ color: colors.azulMarino, fontWeight: '800' }}>
                      Ganancia RutaUCN: {formatearCLP(r.ingreso_rutaucn)}
                    </span>
                  </div>
                </article>
              ))
            )}
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
