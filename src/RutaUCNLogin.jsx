import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from './supabaseClient';
import { useAuth, esCorreoUCN } from './AuthContext';
import {
  extraerOchoDigitosCL,
  formatearOchoDigitos,
  formatearTelefonoCLCompleto,
} from './utils/whatsapp';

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
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  useEffect(() => {
    if (!authLoading && user) {
      navigate('/dashboard', { replace: true });
    }
  }, [authLoading, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const emailLimpio = correo.trim().toLowerCase();
    if (!esCorreoUCN(emailLimpio)) {
      setErrorMsg('Solo se permiten correos institucionales terminados en @alumnos.ucn.cl.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    if (modo === 'registro') {
      if (!nombre.trim()) {
        setErrorMsg('Ingresa tu nombre y apellido para que otros estudiantes puedan identificarte.');
        return;
      }
      if (extraerOchoDigitosCL(telefono).length !== 8) {
        setErrorMsg('Ingresa los 8 dígitos de tu celular chileno (después de +56 9).');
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

        if (error) {
          if (error.message.toLowerCase().includes('invalid login credentials')) {
            throw new Error('Correo o contraseña incorrectos.');
          }
          if (error.message.toLowerCase().includes('email not confirmed')) {
            throw new Error('Tu correo aún no está confirmado. Revisa tu bandeja UCN o pide al administrador desactivar la confirmación de correo en Supabase.');
          }
          throw error;
        }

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
          await supabase.from('usuarios').upsert({
            id: data.user.id,
            correo: emailLimpio,
            nombre: nombre.trim(),
            telefono: telefonoFormateado,
            rol,
          });
          await cargarPerfil(data.user);
          navigate('/dashboard', { replace: true });
        } else {
          setInfoMsg(
            `Cuenta creada para ${emailLimpio}. Si Supabase tiene confirmación de correo activa, revisa tu correo institucional y luego inicia sesión.`
          );
          setModo('login');
        }
      }
    } catch (err) {
      const msg = err.message || '';
      if (msg.toLowerCase().includes('failed to fetch')) {
        setErrorMsg(
          'No se pudo conectar con Supabase. Verifica que VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY estén configuradas en Vercel y haz Redeploy.'
        );
      } else {
        setErrorMsg(msg || 'Ocurrió un error al autenticar.');
      }
    } finally {
      setLoading(false);
    }
  };

  const colors = {
    azulMarino: '#003366',
    amarilloMostaza: '#F2A900',
    blanco: '#FFFFFF',
    fondoGris: '#F4F6F8',
    textoSecundario: '#5A6B7C',
    borde: '#DCE3EA',
    rojoFondo: '#FEF2F2',
    rojoTexto: '#B91C1C',
    verdeFondo: '#ECFDF5',
    verdeTexto: '#047857',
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
      maxWidth: '390px',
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
      backgroundColor: activo ? colors.azulMarino : 'transparent',
      color: activo ? colors.blanco : colors.textoSecundario,
      transition: 'all 0.2s ease',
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
      border: `2px solid ${activo ? colors.amarilloMostaza : colors.borde}`,
      backgroundColor: activo ? 'rgba(242, 169, 0, 0.12)' : colors.blanco,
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
      fontSize: '15px',
      color: colors.azulMarino,
      backgroundColor: colors.fondoGris,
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
      backgroundColor: colors.azulMarino,
      color: colors.blanco,
      border: 'none',
      padding: '14px 20px',
      borderRadius: '10px',
      fontSize: '15px',
      fontWeight: '700',
      cursor: loading ? 'not-allowed' : 'pointer',
      width: '100%',
      marginTop: '6px',
      opacity: loading ? 0.7 : 1,
    },
    infoBox: {
      backgroundColor: 'rgba(242, 169, 0, 0.1)',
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
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.logoContainer}>
          <span style={styles.carIcon}>🚘</span>
          <h1 style={styles.title}>RutaUCN</h1>
          <p style={styles.subtitle}>Carpooling seguro entre estudiantes UCN</p>
        </div>

        <div style={styles.tabs}>
          <button
            type="button"
            style={styles.tab(modo === 'login')}
            onClick={() => {
              setModo('login');
              setErrorMsg('');
              setInfoMsg('');
            }}
          >
            Iniciar Sesión
          </button>
          <button
            type="button"
            style={styles.tab(modo === 'registro')}
            onClick={() => {
              setModo('registro');
              setErrorMsg('');
              setInfoMsg('');
            }}
          >
            Crear Cuenta
          </button>
        </div>

        {errorMsg && <div style={styles.alertError}>{errorMsg}</div>}
        {infoMsg && <div style={styles.alertInfo}>{infoMsg}</div>}

        <form onSubmit={handleSubmit}>
          {modo === 'registro' && (
            <>
              <label style={styles.label}>¿Cómo usarás RutaUCN?</label>
              <div style={styles.roleRow}>
                <button
                  type="button"
                  style={styles.roleButton(rol === 'pasajero')}
                  onClick={() => setRol('pasajero')}
                >
                  <span style={{ fontSize: '20px' }}>🎒</span>
                  <span>Pasajero</span>
                </button>
                <button
                  type="button"
                  style={styles.roleButton(rol === 'conductor')}
                  onClick={() => setRol('conductor')}
                >
                  <span style={{ fontSize: '20px' }}>🚘</span>
                  <span>Conductor</span>
                </button>
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Nombre y Apellido</label>
                <input
                  style={styles.input}
                  type="text"
                  placeholder="Ej: Valentina Rojas"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>WhatsApp de coordinación</label>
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
                      backgroundColor: '#E8EEF4',
                      color: colors.azulMarino,
                      fontWeight: '700',
                      fontSize: '14px',
                      borderRight: `1px solid ${colors.borde}`,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    🇨🇱 +56 9
                  </span>
                  <input
                    style={{
                      ...styles.input,
                      border: 'none',
                      borderRadius: 0,
                      backgroundColor: 'transparent',
                    }}
                    type="tel"
                    inputMode="numeric"
                    placeholder="8765 4321"
                    value={telefono}
                    onChange={(e) => setTelefono(formatearOchoDigitos(e.target.value))}
                    required
                  />
                </div>
                <span style={{ fontSize: '11px', color: colors.textoSecundario, marginTop: '4px', display: 'block' }}>
                  Solo ingresa tus 8 dígitos (el +56 9 ya viene incluido).
                </span>
              </div>
            </>
          )}

          <div style={styles.field}>
            <label style={styles.label}>Correo Institucional UCN</label>
            <input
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
            <label style={styles.label}>Contraseña</label>
            <input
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
