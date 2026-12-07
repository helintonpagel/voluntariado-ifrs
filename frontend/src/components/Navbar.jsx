import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!isAuthenticated) {
    return null;
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  function getLinkClass(path) {
    const isActive = location.pathname === path;
    return `px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive ? "bg-emerald-800 text-white" : "text-emerald-100 hover:bg-emerald-600"}`;
  }

  return (
    <nav className="bg-emerald-700 text-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="text-lg font-bold tracking-tight">
            IFRS Voluntariado
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/dashboard" className={getLinkClass("/dashboard")}>
              Dashboard
            </Link>
            <Link to="/events" className={getLinkClass("/events")}>
              Eventos
            </Link>
            <Link to="/volunteers" className={getLinkClass("/volunteers")}>
              Voluntários
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right text-sm">
            <span className="font-medium block leading-none">{user?.name || user?.email}</span>
            <span className="text-xs text-emerald-200">
              Perfil: {isAdmin ? "Administrador (ADMIN)" : "Usuário (USER)"}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="bg-emerald-900 hover:bg-red-700 text-white text-xs font-semibold px-3 py-2 rounded transition-colors cursor-pointer"
          >
            Sair
          </button>
        </div>
      </div>
    </nav>
  );
}
