import { Link } from 'react-router-dom';

export function StudentAvatar({ nombre = '', small = false }) {
  const iniciales = nombre.trim().split(/\s+/).filter(Boolean).slice(0, 2)
    .map((parte) => Array.from(parte)[0]).join('').toLocaleUpperCase('es');
  return <span className={`student-avatar${small ? ' student-avatar--small' : ''}`} aria-hidden="true">{iniciales || '?'}</span>;
}

export function StudentLink({ id, nombre }) {
  const displayName = nombre?.trim() || 'Estudiante UCN';
  if (!id) return <span>{displayName}</span>;
  return (
    <Link className="student-link" to={`/estudiantes/${encodeURIComponent(id)}`} aria-label={`Ver perfil de ${displayName}`}>
      <StudentAvatar nombre={nombre} small />
      <span><strong>{displayName}</strong><span className="student-link-hint">Ver perfil</span></span>
    </Link>
  );
}
