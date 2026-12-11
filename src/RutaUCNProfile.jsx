import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, esCorreoUCN } from './AuthContext';
import { supabase } from './supabaseClient';
import BottomNav from './components/BottomNav';
import ProfileEditor from './components/ProfileEditor';
import ProfileTrips from './components/ProfileTrips';
import { StudentAvatar } from './components/StudentIdentity';
import { esAdminCorreo } from './RutaUCNAdmin';

export default function RutaUCNProfile() {
  const { user, perfil, cerrarSesion, cargarPerfil } = useAuth();
  const navigate = useNavigate();
  const [editando, setEditando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [saliendo, setSaliendo] = useState(false);
  const [verificacion, setVerificacion] = useState(null);
  const [recargando, setRecargando] = useState(false);
  const editButton = useRef(null);

  useEffect(() => {
    let vigente = true;
    // getUser consulta Auth: el distintivo no depende del rol ni de metadata editable.
    supabase.auth.getUser().then(({ data, error: authError }) => {
      if (!vigente) return;
      const confirmado = data?.user;
      setVerificacion(!authError && confirmado?.id === user?.id && confirmado.email_confirmed_at && esCorreoUCN(confirmado.email) ? user.id : null);
    }).catch(() => { if (vigente) setVerificacion(null); });
    return () => { vigente = false; };
  }, [user?.id]);

  const cerrarEditor = () => {
    setEditando(false);
    requestAnimationFrame(() => editButton.current?.focus());
  };
  const salir = async () => {
    setSaliendo(true);
    setError('');
    try { await cerrarSesion(); navigate('/', { replace: true }); }
    catch { setError('No pudimos cerrar la sesión. Inténtalo nuevamente.'); setSaliendo(false); }
  };
  const reintentarPerfil = async () => {
    setRecargando(true);
    setError('');
    try { await cargarPerfil(user); }
    catch { setError('No pudimos cargar tu perfil. Inténtalo nuevamente.'); }
    finally { setRecargando(false); }
  };

  return <main className="app-screen profile-shell">
    <h1 className="profile-page-title">Mi perfil</h1>
    <p className="profile-intro">Tu espacio en la comunidad RutaUCN.</p>
    <section className="profile-identity" aria-label="Mi identidad">
      <StudentAvatar nombre={perfil?.nombre} />
      <div><p className="profile-eyebrow">Estudiante UCN</p><h2>{perfil?.nombre?.trim() || 'Nombre no registrado'}</h2>
        {verificacion === user?.id && <span className="profile-verified">✓ Correo UCN verificado</span>}
      </div>
    </section>
    <div className="profile-identity-actions">
      <p className="profile-note">Tu ficha pública muestra tu nombre. El correo y la configuración no aparecen en esa ficha.</p>
      {perfil ? <button ref={editButton} className="profile-button" aria-expanded={editando} aria-controls={editando ? 'editar-perfil' : undefined} onClick={() => { setMensaje(''); setEditando((value) => !value); }}>Editar perfil</button>
        : <button className="profile-button" disabled={recargando} onClick={reintentarPerfil}>{recargando ? 'Cargando…' : 'Reintentar cargar perfil'}</button>}
    </div>
    {mensaje && <p role="status" className="profile-message">{mensaje}</p>}
    {editando && perfil && <ProfileEditor perfil={perfil} onClose={cerrarEditor} onSaved={() => { setMensaje('Perfil actualizado correctamente.'); cerrarEditor(); }} />}
    {user?.id && <ProfileTrips userId={user.id} />}
    {esAdminCorreo(perfil?.correo || user?.email) && (
      <section className="profile-section" aria-labelledby="admin-title">
        <h2 id="admin-title">Administración RutaUCN</h2>
        <p className="profile-note">Revisa los ingresos totales por rutas finalizadas y métricas de tracción en tiempo real.</p>
        <button className="profile-button" onClick={() => navigate('/admin')}>
          📊 Ver Panel de Ingresos (Admin)
        </button>
      </section>
    )}
    <section className="profile-section" aria-labelledby="configuracion-title">
      <h2 id="configuracion-title">Configuración</h2>
      <p className="profile-note">Gestiona tu sesión en este dispositivo.</p>
      {error && <p role="alert" className="profile-message profile-message--error">{error}</p>}
      <button className="profile-button profile-button--danger" disabled={saliendo} onClick={salir}>{saliendo ? 'Cerrando sesión…' : 'Cerrar sesión'}</button>
    </section>
    <BottomNav />
  </main>;
}
