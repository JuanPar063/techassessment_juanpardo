import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import SunLogo from './SunLogo';

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="banner-primary sticky top-0 z-50" style={{ boxShadow: '0 4px 24px rgba(3,45,66,0.45), 0 1px 0 rgba(255,255,255,0.05)' }}>
      <nav className="flex justify-between items-center w-full px-6 py-3.5 max-w-7xl mx-auto">
        <Link to="/" className="flex items-center gap-2.5 hover:opacity-95 transition">
          <div className="sun-pulse">
            <SunLogo size={32} className="sun-spin" />
          </div>
          <span className="text-2xl font-display font-bold italic text-white tracking-wide">
            Surfer Grill
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-8 text-sm font-medium">
          <Link to="/" className="text-white/90 hover:text-white transition-colors duration-200">
            Inicio
          </Link>
          <Link to="/book" className="text-white/80 hover:text-white transition-colors duration-200">
            Reservar
          </Link>
          {isAuthenticated && (
            <Link to="/my-reservations" className="text-white/80 hover:text-white transition-colors duration-200">
              Mis Reservas
            </Link>
          )}
          {isAuthenticated && isAdmin && (
            <Link to="/admin" className="text-white/80 hover:text-white transition-colors duration-200 font-bold border-b border-orange-400">
              Admin Dashboard
            </Link>
          )}
        </div>

        {/* Auth / Avatar Section */}
        <div className="flex items-center gap-4 text-sm">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <div className="hidden md:flex flex-col text-right">
                <span className="text-sm font-bold text-white">{user?.name}</span>
                {isAdmin ? (
                  <span className="text-[10px] text-amber-200 font-extrabold uppercase tracking-wider">Administrador</span>
                ) : (
                  <span className="text-[10px] text-blue-200 font-medium">Cliente</span>
                )}
              </div>
              <div className="w-10 h-10 rounded-full bg-white text-primary flex items-center justify-center font-bold text-sm shadow-md ring-2 ring-white/20 select-none">
                {user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'JS'}
              </div>
              <button
                onClick={handleLogout}
                className="border-2 border-white/20 text-white/90 hover:text-white hover:bg-white/10 px-4 py-1.5 rounded-full font-semibold transition-all text-xs"
              >
                Cerrar Sesión
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="bg-secondary hover:bg-amber-600 text-white px-6 py-2 rounded-full font-semibold transition-all active:opacity-80 active:scale-95 shadow-md flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-base">login</span>
              Iniciar Sesión
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
