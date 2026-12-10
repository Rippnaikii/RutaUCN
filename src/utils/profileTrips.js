const TERMINADOS = new Set(['cancelada', 'cancelado', 'finalizada', 'finalizado']);

export const estadoDelViaje = (item) => {
  if (TERMINADOS.has(item.estado)) return item.estado;
  return item.viaje?.estado || item.estado || 'Sin estado';
};

// Sin fecha de salida no es posible determinar el próximo viaje cronológico.
// Priorizamos activos por hora y dejamos los finalizados/cancelados al final.
export const ordenarViajesPerfil = (items) => [...items].sort((a, b) => {
  const terminadoA = TERMINADOS.has(estadoDelViaje(a));
  const terminadoB = TERMINADOS.has(estadoDelViaje(b));
  if (terminadoA !== terminadoB) return Number(terminadoA) - Number(terminadoB);
  if (!terminadoA) return String(a.viaje?.hora || '99').localeCompare(String(b.viaje?.hora || '99'));
  return String(b.created_at || '').localeCompare(String(a.created_at || ''));
});
