export const normalizarTelefonoCL = (telefono = '') => {
  const digitos = String(telefono).replace(/\D/g, '');
  if (!digitos) return '';
  if (digitos.startsWith('56') && digitos.length >= 11) return digitos;
  if (digitos.startsWith('9') && digitos.length === 9) return `56${digitos}`;
  if (digitos.length === 8) return `569${digitos}`;
  return digitos;
};

export const crearEnlaceWhatsApp = (telefono, mensaje) => {
  const numero = normalizarTelefonoCL(telefono);
  if (!numero) return null;
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
};
