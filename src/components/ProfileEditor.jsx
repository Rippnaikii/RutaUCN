import { useState } from 'react';
import { useAuth } from '../AuthContext';
import { extraerNumeroNacionalCL, formatearNumeroNacionalCL, formatearTelefonoCLCompleto } from '../utils/whatsapp';

export default function ProfileEditor({ perfil, onClose, onSaved }) {
  const { actualizarPerfil } = useAuth();
  const [nombre, setNombre] = useState(perfil.nombre || '');
  const [telefono, setTelefono] = useState(formatearNumeroNacionalCL(perfil.telefono || ''));
  const [rol, setRol] = useState(perfil.rol || 'pasajero');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const guardar = async (event) => {
    event.preventDefault();
    setError('');
    if (!nombre.trim()) return setError('Ingresa tu nombre y apellido.');
    if (telefono.trim() && !/^9\d{8}$/.test(extraerNumeroNacionalCL(telefono))) {
      return setError('Ingresa un celular de 9 dígitos, comenzando con 9.');
    }
    setGuardando(true);
    try {
      await actualizarPerfil({ nombre, telefono: telefono.trim() ? formatearTelefonoCLCompleto(telefono) : '', rol });
      onSaved();
    } catch {
      setError('No pudimos guardar los cambios. Tu información sigue en el formulario; vuelve a intentarlo.');
    } finally {
      setGuardando(false);
    }
  };

  return <section className="profile-section" id="editar-perfil" aria-labelledby="editar-title">
    <h2 id="editar-title">Editar perfil</h2>
    <form className="profile-form" onSubmit={guardar}>
      {error && <p role="alert" className="profile-message profile-message--error">{error}</p>}
      <fieldset disabled={guardando}>
        <legend>Rol activo en la plataforma</legend>
        <div className="profile-role-options">{['pasajero', 'conductor'].map((value) => <label key={value}><input type="radio" name="rol" value={value} checked={rol === value} onChange={() => setRol(value)} />{value === 'pasajero' ? 'Pasajero' : 'Conductor'}</label>)}</div>
        <label htmlFor="profile-name">Nombre y apellido</label>
        <input id="profile-name" autoFocus autoComplete="name" value={nombre} onChange={(event) => setNombre(event.target.value)} required />
        <label htmlFor="profile-phone">WhatsApp de coordinación <span className="profile-note">(opcional)</span></label>
        <div className="profile-phone"><span>+56</span><input id="profile-phone" type="tel" inputMode="tel" autoComplete="tel-national" aria-describedby="profile-phone-help" value={telefono} onChange={(event) => setTelefono(formatearNumeroNacionalCL(event.target.value))} placeholder="9 8765 4321" /></div>
        <p id="profile-phone-help" className="profile-note">Puedes pegarlo con o sin +56. Se usa para coordinar viajes; no aparece en tu ficha pública.</p>
        <div className="profile-actions"><button className="profile-button profile-button--primary" type="submit">{guardando ? 'Guardando…' : 'Guardar cambios'}</button><button className="profile-button" type="button" onClick={onClose}>Cancelar</button></div>
      </fieldset>
    </form>
  </section>;
}
