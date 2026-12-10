import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from './supabaseClient';

const AuthContext = createContext(null);

export const esCorreoUCN = (correo = '') => {
  const limpio = correo.trim().toLowerCase();
  return limpio.endsWith('@alumnos.ucn.cl') && limpio.length > '@alumnos.ucn.cl'.length;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [perfil, setPerfil] = useState(null);
  const [loading, setLoading] = useState(true);

  const cargarPerfil = useCallback(async (authUser) => {
    if (!authUser) {
      setPerfil(null);
      return null;
    }

    const { data, error } = await supabase
      .from('usuarios')
      .select('id, correo, nombre, telefono, rol')
      .eq('id', authUser.id)
      .maybeSingle();

    if (error) {
      console.error('Error cargando perfil:', error.message);
    }

    if (data) {
      setPerfil(data);
      return data;
    }

    // Si el usuario existe en Auth pero aún no tiene fila en usuarios, la creamos con metadata
    const emailLimpio = (authUser.email || '').trim().toLowerCase();
    const meta = authUser.user_metadata || {};
    const nuevoPerfil = {
      id: authUser.id,
      correo: emailLimpio,
      nombre: meta.nombre || emailLimpio.split('@')[0] || 'Estudiante UCN',
      telefono: meta.telefono || '',
      rol: meta.rol === 'conductor' ? 'conductor' : 'pasajero',
    };

    const { data: creado, error: upsertError } = await supabase
      .from('usuarios')
      .upsert(nuevoPerfil)
      .select('id, correo, nombre, telefono, rol')
      .single();

    if (upsertError) {
      console.error('Error creando perfil inicial:', upsertError.message);
      setPerfil(nuevoPerfil);
      return nuevoPerfil;
    }

    setPerfil(creado);
    return creado;
  }, []);

  useEffect(() => {
    let mounted = true;

    const iniciar = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!mounted) return;
        const authUser = session?.user ?? null;
        setUser(authUser);
        if (authUser) {
          await cargarPerfil(authUser);
        }
      } catch (err) {
        console.error('Error verificando sesión:', err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    iniciar();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      const authUser = session?.user ?? null;
      setUser(authUser);
      if (authUser) {
        await cargarPerfil(authUser);
      } else {
        setPerfil(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [cargarPerfil]);

  const actualizarPerfil = async (cambios) => {
    if (!user) throw new Error('No hay sesión activa.');

    const payload = {
      id: user.id,
      correo: perfil?.correo || user.email?.trim().toLowerCase(),
      nombre: cambios.nombre !== undefined ? cambios.nombre.trim() : perfil?.nombre || '',
      telefono: cambios.telefono !== undefined ? cambios.telefono.trim() : perfil?.telefono || '',
      rol: cambios.rol || perfil?.rol || 'pasajero',
    };

    const { data, error } = await supabase
      .from('usuarios')
      .upsert(payload)
      .select('id, correo, nombre, telefono, rol')
      .single();

    if (error) throw error;
    setPerfil(data);
    return data;
  };

  const cambiarRol = async (nuevoRol) => {
    if (nuevoRol !== 'pasajero' && nuevoRol !== 'conductor') return;
    return actualizarPerfil({ rol: nuevoRol });
  };

  const cerrarSesion = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    setPerfil(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        perfil,
        loading,
        cargarPerfil,
        actualizarPerfil,
        cambiarRol,
        cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return ctx;
};
