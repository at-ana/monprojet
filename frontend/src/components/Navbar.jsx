import React from "react";
import { Link, useLocation } from "react-router-dom";

export default function Navbar({ user, onLogout }) {
  const location = useLocation();

  const linkStyle = (path) =>
    `block px-4 py-2 rounded transition-all duration-200 hover:bg-gray-700 ${
      location.pathname === path ? "bg-gray-700 font-semibold" : ""
    }`;

  return (
    <aside className="w-64 min-h-screen bg-gray-900 text-white flex flex-col justify-between shadow-lg">
      <div className="p-6">
        <h1 className="text-3xl font-bold text-blue-400 mb-8 tracking-wide">Gestion RH</h1>

        <nav className="space-y-2 text-sm">
          <Link to="/" className={linkStyle("/")}>
            📊 Dashboard
          </Link>

          {user.role === "admin" && (
            <Link to="/employes" className={linkStyle("/employes")}>
              👥 Gestion des Employés
            </Link>
          )}

          {(user.role === "admin" || user.role === "rh" || user.role === "employe") && (
            <>
              <Link to="/absences" className={linkStyle("/absences")}>
                ❌ Absences
              </Link>
              <Link to="/conges" className={linkStyle("/conges")}>
                🌴 Congés
              </Link>
              <Link to="/justifications" className={linkStyle("/justifications")}>
                📝 Justifications
              </Link>
            </>
          )}

          {user.role === "admin" && (
            <>
              <Link to="/penalites" className={linkStyle("/penalites")}>
                ⚠️ Pénalités
              </Link>
              <Link to="/notifications" className={linkStyle("/notifications")}>
                🔔 Notifications
              </Link>
            </>
          )}

          {user.role === "employe" && (
            <Link to="/mon-espace" className={linkStyle("/mon-espace")}>
              👤 Mon espace
            </Link>
          )}

          <Link to="/presences" className={linkStyle("/presences")}>
            🕒 Présences
          </Link>
        </nav>
      </div>

      <div className="p-6 border-t border-gray-700">
        <button
          onClick={onLogout}
          className="w-full bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-white font-semibold"
        >
          🚪 Déconnexion
        </button>
      </div>
    </aside>
  );
}
