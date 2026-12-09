/**
 * Traduce errores de Supabase / Auth / Red a mensajes claros en español
 * para los usuarios de RutaUCN, incluyendo código/detalle técnico para soporte.
 */
export const obtenerMensajeError = (error, contexto = 'realizar esta acción') => {
  const raw =
    typeof error === 'string'
      ? error
      : error?.message || error?.error_description || 'Error desconocido';
  const lower = raw.toLowerCase();
  const code = error?.code || error?.status || '';

  if (
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('load failed') ||
    lower.includes('network request failed')
  ) {
    return {
      titulo: 'Sin conexión con el servidor',
      mensaje:
        'No pudimos conectar con RutaUCN. Revisa tu señal de internet o recarga la página para actualizar la aplicación.',
      esRed: true,
      detalle: raw,
    };
  }

  if (lower.includes('invalid login credentials')) {
    return {
      titulo: 'Datos incorrectos',
      mensaje:
        'El correo o la contraseña no coinciden. Si todavía no te registras, entra en la pestaña "Crear Cuenta".',
      esRed: false,
      detalle: code ? `Código: ${code}` : '',
    };
  }

  if (
    lower.includes('user already registered') ||
    lower.includes('already been registered') ||
    lower.includes('usuarios_correo_key')
  ) {
    return {
      titulo: 'Correo ya registrado',
      mensaje:
        'Ya existe una cuenta con ese correo institucional. Cambia a "Iniciar Sesión" para entrar.',
      esRed: false,
      detalle: '',
    };
  }

  if (lower.includes('email not confirmed')) {
    return {
      titulo: 'Correo pendiente de confirmación',
      mensaje:
        'Tu cuenta fue creada, pero falta confirmar el correo institucional. Revisa tu bandeja UCN.',
      esRed: false,
      detalle: '',
    };
  }

  if (
    lower.includes('rate limit') ||
    lower.includes('too many requests') ||
    String(code) === '429'
  ) {
    return {
      titulo: 'Demasiados intentos',
      mensaje: 'Espera 1 minuto antes de volver a intentarlo.',
      esRed: false,
      detalle: code ? `Código: ${code}` : '',
    };
  }

  if (
    lower.includes('usuarios_correo_check') ||
    lower.includes('alumnos.ucn.cl') ||
    lower.includes('enforce_ucn_email')
  ) {
    return {
      titulo: 'Correo no institucional',
      mensaje: 'Solo se permiten correos universitarios terminados en @alumnos.ucn.cl.',
      esRed: false,
      detalle: '',
    };
  }

  if (lower.includes('password should be at least')) {
    return {
      titulo: 'Contraseña muy corta',
      mensaje: 'Usa una contraseña de al menos 6 caracteres.',
      esRed: false,
      detalle: '',
    };
  }

  if (lower.includes('row-level security') || lower.includes('permission denied')) {
    return {
      titulo: 'Sesión expirada o sin permisos',
      mensaje: 'Por seguridad, cierra sesión y vuelve a ingresar con tu correo UCN.',
      esRed: false,
      detalle: raw,
    };
  }

  return {
    titulo: `Error al ${contexto}`,
    mensaje: raw,
    esRed: false,
    detalle: code ? `Código: ${code}` : '',
  };
};

export const forzarRecargaLimpia = async () => {
  try {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.update()));
    }
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
  } catch {
    // Continuar con reload normal
  }
  window.location.reload();
};
