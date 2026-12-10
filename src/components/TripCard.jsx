import TripRoute from './TripRoute';

// Tarjeta compartida entre el listado y el resumen de viajes del perfil.
export default function TripCard({ viaje, estado, mostrarFecha = false, children }) {
  return (
    <article className="trip-card shared-trip-card">
      {estado && <span className="trip-state">{estado}</span>}
      <div className="trip-summary">
        <div><span>Salida</span><strong>{viaje.hora ? `${String(viaje.hora).slice(0, 5)} hrs` : 'Hora no registrada'}</strong></div>
        {viaje.aporte != null && viaje.aporte !== '' && <div className="trip-price"><span>Aporte por asiento</span><strong>{viaje.aporte}</strong></div>}
      </div>
      {mostrarFecha && <p className="profile-note">Fecha no registrada</p>}
      <TripRoute origen={viaje.origen || 'Origen no registrado'} destino={viaje.destino || 'Destino no registrado'} />
      {viaje.punto_encuentro && <p className="profile-note">Encuentro: {viaje.punto_encuentro}</p>}
      {Number.isInteger(viaje.cupos) && !['cancelada', 'cancelado', 'finalizada', 'finalizado'].includes(estado) && <span className="trip-seats">{viaje.cupos} {viaje.cupos === 1 ? 'cupo disponible' : 'cupos disponibles'}</span>}
      {children}
    </article>
  );
}
