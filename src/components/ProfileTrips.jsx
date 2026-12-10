import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import TripCard from './TripCard';
import { StudentLink } from './StudentIdentity';
import { estadoDelViaje, ordenarViajesPerfil } from '../utils/profileTrips';

function TripPanel({ userId, modo }) {
  const [resultado, setResultado] = useState({ loading: true, items: [], error: '' });
  const [intento, setIntento] = useState(0);
  const pasajero = modo === 'pasajero';

  useEffect(() => {
    const controller = new AbortController();
    const cargar = async () => {
      try {
        const query = pasajero
          ? supabase.from('reservas').select('id, estado, created_at, viaje:viajes(id, origen, destino, hora, aporte, estado, punto_encuentro, conductor_id, conductor:usuarios(id, nombre))').eq('pasajero_id', userId)
          : supabase.from('viajes').select('id, origen, destino, hora, aporte, estado, punto_encuentro, cupos, created_at').eq('conductor_id', userId);
        const { data, error } = await query.abortSignal(controller.signal);
        if (controller.signal.aborted) return;
        if (error) throw error;
        const items = pasajero ? data || [] : (data || []).map((viaje) => ({ id: viaje.id, estado: viaje.estado, created_at: viaje.created_at, viaje }));
        setResultado({ loading: false, items: ordenarViajesPerfil(items), error: '' });
      } catch {
        if (!controller.signal.aborted) setResultado({ loading: false, items: [], error: 'No pudimos cargar estos viajes. Inténtalo nuevamente.' });
      }
    };
    cargar();
    return () => controller.abort();
  }, [userId, pasajero, intento]);

  const reintentar = () => {
    setResultado({ loading: true, items: [], error: '' });
    setIntento((value) => value + 1);
  };

  return (
    <div role="tabpanel" id={`panel-${modo}`} aria-labelledby={`tab-${modo}`}>
      {resultado.loading ? <p role="status" className="profile-note">Cargando tus viajes…</p>
        : resultado.error ? <div role="alert" className="profile-message profile-message--error"><p>{resultado.error}</p><button type="button" className="profile-button" onClick={reintentar}>Reintentar</button></div>
          : resultado.items.length === 0 ? <div className="profile-empty"><h3>{pasajero ? 'Aún no tienes viajes como pasajero' : 'Aún no has publicado viajes'}</h3><p>{pasajero ? 'Encuentra a alguien que vaya en tu dirección.' : 'Comparte tu ruta con otros estudiantes.'}</p><Link className="profile-button profile-button--primary" to={pasajero ? '/dashboard' : '/publicar'}>{pasajero ? 'Buscar viaje' : 'Publicar viaje'}</Link></div>
            : <>
              <p className="profile-note">Primero los viajes activos, ordenados por hora. Aún no se registra una fecha de salida.</p>
              <div className="profile-trip-list">{resultado.items.slice(0, 1).map((item) => item.viaje ? (
                <TripCard key={item.id} viaje={item.viaje} estado={estadoDelViaje(item)} mostrarFecha>
                  {pasajero && <StudentLink id={item.viaje.conductor_id} nombre={item.viaje.conductor?.nombre} />}
                </TripCard>
              ) : <p key={item.id} className="profile-note">Este viaje ya no está disponible.</p>)}</div>
              {resultado.items.length > 1 && <details className="profile-more-trips"><summary>Otros viajes ({resultado.items.length - 1})</summary>
                <div className="profile-trip-list">{resultado.items.slice(1).map((item) => item.viaje ? (
                  <TripCard key={item.id} viaje={item.viaje} estado={estadoDelViaje(item)} mostrarFecha>
                    {pasajero && <StudentLink id={item.viaje.conductor_id} nombre={item.viaje.conductor?.nombre} />}
                  </TripCard>
                ) : <p key={item.id} className="profile-note">Este viaje ya no está disponible.</p>)}</div>
              </details>}
            </>}
      {!resultado.loading && !resultado.error && resultado.items.length > 0 && <Link className="profile-button profile-manage" to="/mis-viajes" state={{ tab: pasajero ? 'reservas' : 'rutas' }}>Gestionar {pasajero ? 'mis reservas' : 'mis rutas'}</Link>}
    </div>
  );
}

export default function ProfileTrips({ userId }) {
  const [modo, setModo] = useState('pasajero');
  const modos = ['pasajero', 'conductor'];
  const cambiarConTeclado = (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 'pasajero' : event.key === 'End' ? 'conductor' : modos.find((value) => value !== modo);
    setModo(next);
    document.getElementById(`tab-${next}`)?.focus();
  };
  return <section className="profile-section" aria-labelledby="mis-viajes-title">
    <h2 id="mis-viajes-title">Mis viajes</h2>
    <div role="tablist" aria-label="Viajes por rol" className="profile-tabs">
      {modos.map((value) => <button key={value} type="button" role="tab" id={`tab-${value}`} aria-selected={modo === value} aria-controls={`panel-${value}`} tabIndex={modo === value ? 0 : -1} onKeyDown={cambiarConTeclado} onClick={() => setModo(value)}>Como {value}</button>)}
    </div>
    <TripPanel key={`${userId}-${modo}`} userId={userId} modo={modo} />
  </section>;
}
