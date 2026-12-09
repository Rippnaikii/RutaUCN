import { colors } from './theme';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from './supabaseClient';
import { useAuth, esCorreoUCN } from './AuthContext';
import {
  extraerNumeroNacionalCL,
  formatearNumeroNacionalCL,
  formatearTelefonoCLCompleto,
} from './utils/whatsapp';
import { obtenerMensajeError, forzarRecargaLimpia } from './utils/errorMessages';

const RutaUCNLogin = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading, cargarPerfil } = useAuth();

  const [modo, setModo] = useState('login'); // 'login' | 'registro'
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [rol, setRol] = useState('pasajero');
  const [loading, setLoading] = useState(false);
  const [errorInfo, setErrorInfo] = useState(null);
  const [infoMsg, setInfoMsg] = useState('');

  useEffect(() => {
    if (!authLoading && user) {
      navigate('/dashboard', { replace: true });
    }
  }, [authLoading, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorInfo(null);
    setInfoMsg('');

    const emailLimpio = correo.trim().toLowerCase();
    if (!esCorreoUCN(emailLimpio)) {
      setErrorInfo({
        titulo: 'Correo no institucional',
        mensaje: 'Solo se permiten correos institucionales terminados en @alumnos.ucn.cl.',
      });
      return;
    }

    if (password.length < 6) {
      setErrorInfo({
        titulo: 'Contraseña muy corta',
        mensaje: 'La contraseña debe tener al menos 6 caracteres.',
      });
      return;
    }

    if (modo === 'registro') {
      if (!nombre.trim()) {
        setErrorInfo({
          titulo: 'Falta tu nombre',
          mensaje: 'Ingresa tu nombre y apellido para que otros estudiantes puedan identificarte.',
        });
        return;
      }
      if (!/^9\d{8}$/.test(extraerNumeroNacionalCL(telefono))) {
        setErrorInfo({
          titulo: 'Teléfono incompleto',
          mensaje: 'Ingresa tu celular de 9 dígitos, comenzando con 9. Por ejemplo: 9 8765 4321.',
        });
        return;
      }
    }

    const telefonoFormateado = formatearTelefonoCLCompleto(telefono);

    try {
      setLoading(true);

      if (modo === 'login') {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: emailLimpio,
          password,
        });

        if (error) throw error;

        if (data?.user) {
          await cargarPerfil(data.user);
          navigate('/dashboard', { replace: true });
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: emailLimpio,
          password,
          options: {
            data: {
              nombre: nombre.trim(),
              telefono: telefonoFormateado,
              rol,
            },
          },
        });

        if (error) throw error;

        if (data?.session && data?.user) {
          const { error: upsertErr } = await supabase.from('usuarios').upsert({
            id: data.user.id,
            correo: emailLimpio,
            nombre: nombre.trim(),
            telefono: telefonoFormateado,
            rol,
          });
          if (upsertErr) throw upsertErr;
          await cargarPerfil(data.user);
          navigate('/dashboard', { replace: true });
        } else {
          setInfoMsg(
            `Cuenta creada para ${emailLimpio}. Si la confirmación de correo está activa, revisa tu bandeja UCN y luego inicia sesión.`
          );
          setModo('login');
        }
      }
    } catch (err) {
      setErrorInfo(
        obtenerMensajeError(err, modo === 'login' ? 'iniciar sesión' : 'crear tu cuenta')
      );
    } finally {
      setLoading(false);
    }
  };


  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '20px 16px',
      boxSizing: 'border-box',
      backgroundColor: colors.fondoGris,
      fontFamily: 'system-ui, -apple-system, sans-serif',
    },
    card: {
      backgroundColor: colors.blanco,
      padding: '32px 24px',
      borderRadius: '16px',
      boxShadow: '0 8px 30px rgba(0, 51, 102, 0.08)',
      maxWidth: '460px',
      width: '100%',
      boxSizing: 'border-box',
    },
    logoContainer: {
      textAlign: 'center',
      marginBottom: '20px',
    },
    carIcon: {
      fontSize: '42px',
      marginBottom: '6px',
      display: 'block',
    },
    title: {
      color: colors.azulMarino,
      fontSize: '28px',
      fontWeight: '800',
      margin: '0 0 4px 0',
      letterSpacing: '-0.5px',
    },
    subtitle: {
      color: colors.textoSecundario,
      fontSize: '14px',
      margin: 0,
    },
    tabs: {
      display: 'flex',
      backgroundColor: colors.fondoGris,
      borderRadius: '10px',
      padding: '4px',
      marginBottom: '20px',
    },
    tab: (activo) => ({
      flex: 1,
      border: 'none',
      borderRadius: '8px',
      padding: '10px 12px',
      fontSize: '14px',
      fontWeight: '700',
      cursor: 'pointer',
      backgroundColor: activo ? colors.azulOceano : 'transparent',
      color: activo ? colors.blanco : colors.textoSecundario,
      transition: 'box-shadow 0.2s ease',
    }),
    roleRow: {
      display: 'flex',
      gap: '10px',
      marginBottom: '16px',
    },
    roleButton: (activo) => ({
      flex: 1,
      padding: '12px 10px',
      borderRadius: '10px',
      border: `2px solid ${activo ? colors.azulOceano : colors.borde}`,
      backgroundColor: activo ? colors.azulSuave : colors.blanco,
      color: colors.azulMarino,
      fontWeight: '700',
      fontSize: '13px',
      cursor: 'pointer',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '4px',
    }),
    field: {
      marginBottom: '14px',
    },
    label: {
      display: 'block',
      fontSize: '12px',
      fontWeight: '700',
      color: colors.azulMarino,
      marginBottom: '6px',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
    },
    input: {
      width: '100%',
      padding: '12px 14px',
      fontSize: '16px',
      color: colors.azulMarino,
      backgroundColor: colors.blanco,
      border: `1px solid ${colors.borde}`,
      borderRadius: '10px',
      boxSizing: 'border-box',
      outline: 'none',
    },
    alertError: {
      backgroundColor: colors.rojoFondo,
      color: colors.rojoTexto,
      borderRadius: '8px',
      padding: '10px 12px',
      fontSize: '13px',
      marginBottom: '14px',
      lineHeight: '1.4',
    },
    alertInfo: {
      backgroundColor: colors.verdeFondo,
      color: colors.verdeTexto,
      borderRadius: '8px',
      padding: '10px 12px',
      fontSize: '13px',
      marginBottom: '14px',
      lineHeight: '1.4',
    },
    submitButton: {
      backgroundColor: colors.amarilloMostaza,
      color: colors.azulMarino,
      border: 'none',
      padding: '14px 20px',
      borderRadius: '10px',
      fontSize: '16px',
      fontWeight: '700',
      cursor: loading ? 'not-allowed' : 'pointer',
      width: '100%',
      marginTop: '6px',
      opacity: loading ? 0.7 : 1,
    },
    infoBox: {
      backgroundColor: colors.azulSuave,
      borderLeft: `4px solid ${colors.amarilloMostaza}`,
      padding: '10px 12px',
      borderRadius: '6px',
      marginTop: '18px',
      fontSize: '12px',
      color: colors.azulMarino,
      lineHeight: '1.4',
    },
  };

  return (
    <div className="app-screen" style={styles.container}>
      <div className="login-card" style={styles.card}>
        <div className="login-brand" style={styles.logoContainer}>
          <span style={styles.carIcon}>🚘</span>
          <h1 style={styles.title}>RutaUCN</h1>
          <p style={styles.subtitle}>Carpooling seguro entre estudiantes UCN</p>
        </div>

        <div style={styles.tabs}>
          <button
            type="button"
            aria-pressed={modo === 'login'} style={styles.tab(modo === 'login')}
            onClick={() => {
              setModo('login');
              setErrorInfo(null);
              setInfoMsg('');
            }}
          >
            Iniciar Sesión
          </button>
          <button
            type="button"
            aria-pressed={modo === 'registro'} style={styles.tab(modo === 'registro')}
            onClick={() => {
              setModo('registro');
              setErrorInfo(null);
              setInfoMsg('');
            }}
          >
            Crear Cuenta
          </button>
        </div>

        {errorInfo && (
          <div style={styles.alertError}>
            <div style={{ fontWeight: '800', marginBottom: '4px' }}>
              ⚠️ {errorInfo.titulo}
            </div>
            <div>{errorInfo.mensaje}</div>
            {errorInfo.detalle && (
              <div style={{ fontSize: '11px', opacity: 0.8, marginTop: '6px' }}>
                Detalle: {errorInfo.detalle}
              </div>
            )}
            {errorInfo.esRed && (
              <button
                type="button"
                onClick={forzarRecargaLimpia}
                style={{
                  marginTop: '10px',
                  backgroundColor: colors.rojoTexto,
                  color: colors.blanco,
                  border: 'none',
                  borderRadius: '6px',
                  padding: '7px 12px',
                  fontSize: '12px',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                ↻ Recargar y actualizar app
              </button>
            )}
          </div>
        )}
        {infoMsg && <div style={styles.alertInfo}>{infoMsg}</div>}

        <form onSubmit={handleSubmit}>
          {modo === 'registro' && (
            <>
              <label style={styles.label}>¿Cómo usarás RutaUCN?</label>
              <div style={styles.roleRow}>
                <button
                  type="button"
                  aria-pressed={rol === 'pasajero'} style={styles.roleButton(rol === 'pasajero')}
                  onClick={() => setRol('pasajero')}
                >
                  <span style={{ fontSize: '20px' }}>🎒</span>
                  <span>Pasajero</span>
                </button>
                <button
                  type="button"
                  aria-pressed={rol === 'conductor'} style={styles.roleButton(rol === 'conductor')}
                  onClick={() => setRol('conductor')}
                >
                  <span style={{ fontSize: '20px' }}>🚘</span>
                  <span>Conductor</span>
                </button>
              </div>

              <div style={styles.field}>
                <label htmlFor="rutaucnlogin-1" style={styles.label}>Nombre y Apellido</label>
                <input id="rutaucnlogin-1"
                  style={styles.input}
                  type="text"
                  placeholder="Ej: Valentina Rojas"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                />
              </div>

              <div style={styles.field}>
                <label htmlFor="registro-telefono" style={styles.label}>WhatsApp de coordinación</label>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    backgroundColor: colors.fondoGris,
                    border: `1px solid ${colors.borde}`,
                    borderRadius: '10px',
                    overflow: 'hidden',
                  }}
                >
                  <span
                    style={{
                      padding: '12px 12px',
                      backgroundColor: colors.azulSuave,
                      color: colors.azulMarino,
                      fontWeight: '700',
                      fontSize: '14px',
                      borderRight: `1px solid ${colors.borde}`,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    🇨🇱 +56
                  </span>
                  <input
                    style={{
                      ...styles.input,
                      border: 'none',
                      borderRadius: 0,
                      backgroundColor: 'transparent',
                    }}
                    type="tel"
                    id="registro-telefono"
                    autoComplete="tel-national"
                    aria-describedby="registro-telefono-ayuda"
                    inputMode="numeric"
                    placeholder="9 8765 4321"
                    value={telefono}
                    onChange={(e) => setTelefono(formatearNumeroNacionalCL(e.target.value))}
                    required
                  />
                </div>
                <span id="registro-telefono-ayuda" style={{ fontSize: '11px', color: colors.textoSecundario, marginTop: '4px', display: 'block' }}>
                  Escribe o pega tu celular, con o sin +56. El formato se ajusta solo.
                </span>
              </div>
            </>
          )}

          <div style={styles.field}>
            <label htmlFor="rutaucnlogin-2" style={styles.label}>Correo Institucional UCN</label>
            <input id="rutaucnlogin-2"
              style={styles.input}
              type="email"
              placeholder="nombre.apellido@alumnos.ucn.cl"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div style={styles.field}>
            <label htmlFor="rutaucnlogin-3" style={styles.label}>Contraseña</label>
            <input id="rutaucnlogin-3"
              style={styles.input}
              type="password"
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={modo === 'login' ? 'current-password' : 'new-password'}
              required
            />
          </div>

          <button type="submit" style={styles.submitButton} disabled={loading}>
            {loading
              ? 'Verificando...'
              : modo === 'login'
              ? 'Ingresar a RutaUCN'
              : 'Registrarme y entrar'}
          </button>
        </form>

        <div style={styles.infoBox}>
          <strong>Comunidad verificada:</strong> Acceso exclusivo con correo{' '}
          <code>@alumnos.ucn.cl</code>. Puedes cambiar entre Pasajero y Conductor en cualquier
          momento desde tu Perfil.
        </div>
      </div>
    </div>
  );
};

export default RutaUCNLogin;
