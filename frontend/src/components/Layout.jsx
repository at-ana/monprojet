// src/components/Layout.jsx
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";

export default function Layout({ user, children, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const menuItems = [
    { label: "Dashboard", path: "/", roles: ["admin", "employe", "rh"] },
    { label: "Employés", path: "/employes", roles: ["admin", "rh"] },
    { label: "Présences", path: "/presences", roles: ["admin", "employe", "rh"] },
    { label: "Absences", path: "/absences", roles: ["admin", "employe", "rh"] },
    { label: "Congés", path: "/conges", roles: ["admin", "employe", "rh"] },
    { label: "Notifications", path: "/notifications", roles: ["admin", "employe", "rh"] },
  ];

  // Fonction pour déterminer si un menu est actif
  const isActive = (path) => location.pathname === path;

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside
        className={`fixed z-30 inset-y-0 left-0 bg-white shadow-md w-64 transform ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } transition-transform duration-300 ease-in-out md:relative md:translate-x-0`}
      >
        <div className="p-4 font-bold text-2xl border-b">
          Mon Application
        </div>
        <nav className="p-4 space-y-1">
          {menuItems
            .filter((item) => item.roles.includes(user.role))
            .map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`block px-3 py-2 rounded hover:bg-gray-200 ${
                  isActive(item.path) ? "bg-blue-600 text-white" : "text-gray-700"
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                {item.label}
              </Link>
            ))}
        </nav>
      </aside>

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-h-screen md:pl-64">
        {/* Navbar */}
        <header className="flex items-center justify-between bg-white shadow px-4 h-14">
          <button
            className="md:hidden p-2 focus:outline-none"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className="font-semibold">
            Bonjour, {user.nom} {user.prenom}
          </div>

          <button
            onClick={onLogout}
            className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
          >
            Déconnexion
          </button>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 overflow-auto bg-gray-50">{children}</main>
      </div>
    </div>
  );
}

