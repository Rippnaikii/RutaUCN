/**
 * Extrae los 8 dígitos locales de un celular chileno (después de +56 9).
 * Acepta entradas como: "87654321", "9 8765 4321", "+56 9 8765 4321", "56987654321".
 */
export const extraerOchoDigitosCL = (entrada = '') => {
  let digitos = String(entrada).replace(/\D/g, '');
  if (digitos.startsWith('569') && digitos.length >= 11) {
    digitos = digitos.slice(3);
  } else if (digitos.startsWith('56') && digitos.length >= 10) {
    digitos = digitos.slice(2);
    if (digitos.startsWith('9') && digitos.length >= 9) {
      digitos = digitos.slice(1);
    }
  } else if (digitos.startsWith('9') && digitos.length >= 9) {
    digitos = digitos.slice(1);
  }
  return digitos.slice(0, 8);
};

// Conserva todos los dígitos nacionales para validar sin truncar el número.
export const extraerNumeroNacionalCL = (entrada = '') => {
  const texto = String(entrada).trim();
  const digitos = texto.replace(/\D/g, '');
  if (digitos.startsWith('0056')) return digitos.slice(4);
  if (digitos.startsWith('56') && (texto.startsWith('+') || digitos.length > 9)) {
    return digitos.slice(2);
  }
  return digitos;
};

export const formatearNumeroNacionalCL = (entrada = '') => {
  const digitos = extraerNumeroNacionalCL(entrada);
  return [digitos.slice(0, 1), digitos.slice(1, 5), digitos.slice(5)]
    .filter(Boolean)
    .join(' ');
};

export const formatearOchoDigitos = (ochoDigitos = '') => {
  const d = extraerOchoDigitosCL(ochoDigitos);
  if (d.length <= 4) return d;
  return `${d.slice(0, 4)} ${d.slice(4)}`;
};

export const formatearTelefonoCLCompleto = (entrada = '') => {
  const d = extraerOchoDigitosCL(entrada);
  if (d.length !== 8) return '';
  return `+56 9 ${d.slice(0, 4)} ${d.slice(4)}`;
};

export const normalizarTelefonoCL = (telefono = '') => {
  const d = extraerOchoDigitosCL(telefono);
  if (d.length === 8) return `569${d}`;
  const digitos = String(telefono).replace(/\D/g, '');
  return digitos;
};

export const crearEnlaceWhatsApp = (telefono, mensaje) => {
  const numero = normalizarTelefonoCL(telefono);
  if (!numero) return null;
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
};
