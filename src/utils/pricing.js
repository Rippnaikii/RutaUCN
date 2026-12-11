export const TARIFA_SERVICIO_CLP = 200;

/**
 * Convierte entradas como "$1.000", "1400", "$ 1.500 CLP" a un número entero en CLP.
 */
export const parsearMontoCLP = (valor) => {
  if (typeof valor === 'number' && Number.isFinite(valor)) {
    return Math.max(0, Math.round(valor));
  }
  const digitos = String(valor ?? '').replace(/\D/g, '');
  if (!digitos) return 0;
  const num = parseInt(digitos, 10);
  return Number.isNaN(num) ? 0 : Math.max(0, num);
};

/**
 * Formatea un número entero en pesos chilenos: 1400 -> "$1.400"
 */
export const formatearCLP = (monto) => {
  const num = parsearMontoCLP(monto);
  return `$${num.toLocaleString('es-CL')}`;
};

/**
 * Calcula el desglose transparente por asiento para pasajero, conductor y RutaUCN.
 */
export const calcularDesgloseViaje = (aporteRaw, cupos = 1) => {
  const aporteConductor = parsearMontoCLP(aporteRaw);
  const tarifaServicio = TARIFA_SERVICIO_CLP;
  const totalPasajero = aporteConductor + tarifaServicio;
  const cantCupos = Math.max(0, Number(cupos) || 0);

  return {
    aporteConductor,
    tarifaServicio,
    totalPasajero,
    aporteConductorTexto: formatearCLP(aporteConductor),
    tarifaServicioTexto: formatearCLP(tarifaServicio),
    totalPasajeroTexto: formatearCLP(totalPasajero),
    recuperacionMaximaConductor: aporteConductor * cantCupos,
    recuperacionMaximaTexto: formatearCLP(aporteConductor * cantCupos),
    comisionEstimadaRutaUCN: tarifaServicio * cantCupos,
    comisionEstimadaTexto: formatearCLP(tarifaServicio * cantCupos),
  };
};
