import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from './supabaseClient';
import BottomNav from './components/BottomNav';
import { StudentAvatar } from './components/StudentIdentity';

function PublicProfile({ id }) {
  const [resultado, setResultado] = useState({ loading: true, persona: null, error: '' });
  const [intento, setIntento] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const cargar = async () => {
      try {
        // Proyección mínima: no se solicitan correo, teléfono, viajes ni metadata.
        // La base de datos conserva sus políticas RLS; esta consulta no las evita.
        const { data, error } = await supabase.from('usuarios').select('id, nombre').eq('id', id).abortSignal(controller.signal).maybeSingle();
        if (controller.signal.aborted) return;
        if (error) throw error;
        setResultado({ loading: false, persona: data ? { id: data.id, nombre: data.nombre } : null, error: '' });
      } catch {
        if (!controller.signal.aborted) setResultado({ loading: false, persona: null, error: 'No pudimos cargar este perfil. Puede que no esté disponible para tu cuenta.' });
      }
    };
    cargar();
    return () => controller.abort();
  }, [id, intento]);

  return <main className="app-screen profile-shell">
    <Link className="profile-back" to="/dashboard">← Volver a los viajes</Link>
    <h1 className="profile-page-title">Perfil del estudiante</h1>
    {resultado.loading ? <p role="status">Cargando perfil…</p> : resultado.error ? <section className="profile-section" role="alert"><p>{resultado.error}</p><button className="profile-button" onClick={() => { setResultado({ loading: true, persona: null, error: '' }); setIntento((value) => value + 1); }}>Reintentar</button></section> : !resultado.persona ? <section className="profile-section"><h2>Perfil no disponible</h2><p>El estudiante ya no está disponible o no tienes acceso a su ficha.</p></section> : <>
      <section className="profile-identity profile-identity--public" aria-label="Identidad pública">
        <StudentAvatar nombre={resultado.persona.nombre} />
        <div><p className="profile-eyebrow">Comunidad RutaUCN</p><h2>{resultado.persona.nombre?.trim() || 'Nombre no registrado'}</h2></div>
      </section>
      <section className="profile-section"><h2>Información compartida</h2><p className="profile-note">No hay información universitaria compartida disponible.</p></section>
    </>}
    <BottomNav />
  </main>;
}

export default function RutaUCNPublicProfile() {
  const { id } = useParams();
  return <PublicProfile key={id} id={id} />;
}
