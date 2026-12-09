import PageHeader from './components/PageHeader';
import { colors } from './theme';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import {
  extraerOchoDigitosCL,
  formatearOchoDigitos,
  formatearTelefonoCLCompleto,
} from './utils/whatsapp';
import BottomNav from './components/BottomNav';

const RutaUCNProfile = () => {
  const navigate = useNavigate();
  const { perfil, actualizarPerfil, cerrarSesion } = useAuth();

  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [rol, setRol] = useState('pasajero');
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (perfil) {
      setNombre(perfil.nombre || '');
      setTelefono(formatearOchoDigitos(perfil.telefono || ''));
      setRol(perfil.rol || 'pasajero');
    }
  }, [perfil]);

  const handleGuardar = async (e) => {
    e.preventDefault();
    setMensaje('');
    setErrorMsg('');

    if (!nombre.trim()) {
      setErrorMsg('Tu nombre no puede quedar vacío.');
      return;
    }

    if (telefono.trim() && extraerOchoDigitosCL(telefono).length !== 8) {
      setErrorMsg('Ingresa los 8 dígitos de tu celular chileno (después de +56 9).');
      return;
    }

    try {
      setGuardando(true);
      await actualizarPerfil({
        nombre,
        telefono: telefono.trim() ? formatearTelefonoCLCompleto(telefono) : '',
        rol,
      });
      setMensaje('Perfil actualizado correctamente.');
    } catch (err) {
      setErrorMsg(err.message || 'Error al guardar tu perfil.');
    } finally {
      setGuardando(false);
    }
  };

  const handleLogout = async () => {
    await cerrarSesion();
    navigate('/', { replace: true });
  };


  const styles = {
    container: {
      backgroundColor: colors.fondoGris,
      minHeight: '100vh',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      paddingBottom: '88px',
      boxSizing: 'border-box',
    },
    mobileWrapper: {
      width: '100%',
      maxWidth: '680px',
      padding: '24px 20px',
      boxSizing: 'border-box',
    },
    title: {
      fontSize: '24px',
      fontWeight: '800',
      color: colors.azulMarino,
      margin: '0 0 4px 0',
    },
    subtitle: {
      fontSize: '13px',
      color: colors.textoSecundario,
      margin: '0 0 20px 0',
    },
    card: {
      backgroundColor: colors.blanco,
      borderRadius: '16px',
      padding: '20px',
      border: `1px solid ${colors.borde}`,
      marginBottom: '16px',
    },
    label: {
      display: 'block',
      fontSize: '12px',
      fontWeight: '700',
      color: colors.textoSecundario,
      textTransform: 'uppercase',
      letterSpacing: '0.6px',
      marginBottom: '6px',
    },
    input: {
      width: '100%',
      padding: '12px 14px',
      borderRadius: '10px',
      border: `1px solid ${colors.borde}`,
      backgroundColor: colors.blanco,
      color: colors.azulMarino,
      fontSize: '16px',
      boxSizing: 'border-box',
      marginBottom: '14px',
      outline: 'none',
    },
    roleRow: {
      display: 'flex',
      gap: '10px',
      marginBottom: '18px',
    },
    roleBtn: (activo) => ({
      flex: 1,
      padding: '12px 10px',
      borderRadius: '10px',
      border: `2px solid ${activo ? colors.azulOceano : colors.borde}`,
      backgroundColor: activo ? colors.azulSuave : colors.blanco,
      color: colors.azulMarino,
      fontWeight: '700',
      fontSize: '13px',
      cursor: 'pointer',
    }),
    saveBtn: {
      width: '100%',
      backgroundColor: colors.amarilloMostaza,
      color: colors.azulMarino,
      border: 'none',
      borderRadius: '10px',
      padding: '14px',
      fontSize: '16px',
      fontWeight: '700',
      cursor: 'pointer',
    },
    logoutBtn: {
      width: '100%',
      backgroundColor: colors.rojoFondo,
      color: colors.rojoTexto,
      border: `1px solid ${colors.rojoTexto}`,
      borderRadius: '10px',
      padding: '13px',
      fontSize: '14px',
      fontWeight: '700',
      cursor: 'pointer',
    },
  };

  return (
    <div className="app-screen" style={styles.container}>
      <div style={styles.mobileWrapper}>
        <PageHeader title="Mi perfil UCN" subtitle={perfil?.correo || 'Usuario verificado'} />

        <div style={styles.card}>
          {mensaje && (
            <div
              style={{
                backgroundColor: colors.verdeFondo,
                color: colors.verdeTexto,
                padding: '10px 12px',
                borderRadius: '8px',
                fontSize: '13px',
                marginBottom: '14px',
              }}
            >
              {mensaje}
            </div>
          )}
          {errorMsg && (
            <div
              style={{
                backgroundColor: colors.rojoFondo,
                color: colors.rojoTexto,
                padding: '10px 12px',
                borderRadius: '8px',
                fontSize: '13px',
                marginBottom: '14px',
              }}
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleGuardar}>
            <label style={styles.label}>Rol activo en la plataforma</label>
            <div style={styles.roleRow}>
              <button
                type="button"
                aria-pressed={rol === 'pasajero'} style={styles.roleBtn(rol === 'pasajero')}
                onClick={() => setRol('pasajero')}
              >
                🎒 Pasajero
              </button>
              <button
                type="button"
                aria-pressed={rol === 'conductor'} style={styles.roleBtn(rol === 'conductor')}
                onClick={() => setRol('conductor')}
              >
                🚘 Conductor
              </button>
            </div>

            <label htmlFor="rutaucnprofile-1" style={styles.label}>Nombre y Apellido</label>
            <input id="rutaucnprofile-1"
              style={styles.input}
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Demian Morales"
            />

            <label style={styles.label}>Teléfono WhatsApp</label>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: colors.fondoGris,
                border: `1px solid ${colors.borde}`,
                borderRadius: '10px',
                overflow: 'hidden',
                marginBottom: '14px',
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
                🇨🇱 +56 9
              </span>
              <input
                style={{
                  ...styles.input,
                  border: 'none',
                  borderRadius: 0,
                  marginBottom: 0,
                  backgroundColor: 'transparent',
                }}
                type="tel"
                inputMode="numeric"
                value={telefono}
                onChange={(e) => setTelefono(formatearOchoDigitos(e.target.value))}
                placeholder="8765 4321"
              />
            </div>

            <button type="submit" style={styles.saveBtn} disabled={guardando}>
              {guardando ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </form>
        </div>

        <button type="button" style={styles.logoutBtn} onClick={handleLogout}>
          Cerrar sesión
        </button>
      </div>

      <BottomNav />
    </div>
  );
};

export default RutaUCNProfile;
