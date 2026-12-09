export default function TripRoute({ origen, destino }) {
 return <div className="trip-route" aria-label="Recorrido del viaje">
 <div className="trip-stop"><span>Origen</span><strong>{origen || 'Campus UCN'}</strong></div>
 <div className="trip-stop trip-stop--arrival"><span>Destino</span><strong>{destino}</strong></div>
 </div>;
}
