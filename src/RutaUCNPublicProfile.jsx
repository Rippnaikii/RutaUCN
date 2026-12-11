import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from './supabaseClient';
import { colors } from './theme';
import BottomNav from './components/BottomNav';
import { StudentAvatar } from './components/StudentIdentity';

function PublicProfile({ id }) {
  const [resultado, setResultado] = useState({
    loading: true,
    persona: null,
    stats: { publicadas: 0, finalizadas: 0 },
    error: '',
  });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const cargar = async () => {
      try {
        // Proyección mínima: no se solicitan correo, teléfono ni metadata privada.
        // La base de datos conserva sus políticas RLS; esta consulta no las evita.
        const [resPersona, resViajes] = await Promise.all([
          supabase
            .from('usuarios')
            .select('id, nombre, rol')
            .eq('id', id)
            .abortSignal(controller.signal)
            .maybeSingle(),
          supabase
            .from('viajes')
            .select('id, estado')
            .eq('conductor_id', id)
            .abortSignal(controller.signal),
        ]);

        if (controller.signal.aborted) return;
        if (resPersona.error) throw resPersona.error;

        const viajes = resViajes.data || [];
        const publicadas = viajes.filter((v) => v.estado !== 'cancelado').length;
        const finalizadas = viajes.filter((v) => v.estado === 'finalizado').length;

        setResultado({
          loading: false,
          persona: resPersona.data
            ? {
                id: resPersona.data.id,
                nombre: resPersona.data.nombre,
                rol: resPersona.data.rol,
              }
            : null,
          stats: { publicadas, finalizadas },
          error: '',
        });
      } catch {
        if (!controller.signal.aborted) {
          setResultado({
            loading: false,
            persona: null,
            stats: { publicadas: 0, finalizadas: 0 },
            error: 'No pudimos cargar este perfil. Puede que no esté disponible para tu cuenta.',
          });
        }
      }
    };
    cargar();
    return () => controller.abort();
  }, [id, intento]);

  return (
    <main className="app-screen profile-shell">
      <Link className="profile-back" to="/dashboard">
        ← Volver a los viajes
      </Link>
      <h1 className="profile-page-title">Perfil del estudiante</h1>

      {resultado.loading ? (
        <p role="status">Cargando perfil…</p>
      ) : resultado.error ? (
        <section className="profile-section" role="alert">
          <p>{resultado.error}</p>
          <button
            className="profile-button"
            onClick={() => {
              setResultado({
                loading: true,
                persona: null,
                stats: { publicadas: 0, finalizadas: 0 },
                error: '',
              });
              setIntento((value) => value + 1);
            }}
          >
            Reintentar
          </button>
        </section>
      ) : !resultado.persona ? (
        <section className="profile-section">
          <h2>Perfil no disponible</h2>
          <p>El estudiante ya no está disponible o no tienes acceso a su ficha.</p>
        </section>
      ) : (
        <>
          <section className="profile-identity profile-identity--public" aria-label="Identidad pública">
            <StudentAvatar nombre={resultado.persona.nombre} />
            <div>
              <p className="profile-eyebrow">Comunidad RutaUCN</p>
              <h2>{resultado.persona.nombre?.trim() || 'Nombre no registrado'}</h2>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  marginTop: '6px',
                  padding: '4px 10px',
                  borderRadius: '999px',
                  backgroundColor: colors.verdeFondo,
                  color: colors.verdeTexto,
                  fontSize: '12px',
                  fontWeight: '700',
                }}
              >
                ✓ Identidad UCN verificada (@alumnos.ucn.cl)
              </span>
            </div>
          </section>

          <section className="profile-section">
            <h2>Actividad en la comunidad</h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '12px',
                marginTop: '10px',
              }}
            >
              <div
                style={{
                  backgroundColor: colors.fondoGris,
                  border: `1px solid ${colors.borde}`,
                  borderRadius: '12px',
                  padding: '12px',
                }}
              >
                <div style={{ fontSize: '11px', color: colors.textoSecundario, fontWeight: '700' }}>
                  Rutas publicadas
                </div>
                <div style={{ fontSize: '20px', fontWeight: '800', color: colors.azulMarino }}>
                  {resultado.stats.publicadas}
                </div>
              </div>
              <div
                style={{
                  backgroundColor: colors.fondoGris,
                  border: `1px solid ${colors.borde}`,
                  borderRadius: '12px',
                  padding: '12px',
                }}
              >
                <div style={{ fontSize: '11px', color: colors.textoSecundario, fontWeight: '700' }}>
                  Viajes finalizados
                </div>
                <div style={{ fontSize: '20px', fontWeight: '800', color: colors.azulMarino }}>
                  {resultado.stats.finalizadas}
                </div>
              </div>
            </div>
            <p className="profile-note" style={{ marginTop: '12px' }}>
              Por privacidad, el correo y WhatsApp solo se comparten al confirmar una reserva.
            </p>
          </section>
        </>
      )}

      <BottomNav />
    </main>
  );
}

export default function RutaUCNPublicProfile() {
  const { id } = useParams();
  return <PublicProfile key={id} id={id} />;
}
