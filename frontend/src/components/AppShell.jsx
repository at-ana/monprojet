import React, { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  BarChart3,
  Activity,
  Users,
  Clock,
  CalendarX2,
  Plane,
  ClipboardCheck,
  FileText,
  AlertTriangle,
  Receipt,
  Bell,
  UserCircle,
  ShieldCheck,
  Menu,
  X,
  LogOut,
  ChevronDown,
  Search,
  Sparkles,
} from "lucide-react";

const NAV = {
  admin: [
    {
      section: "Pilotage",
      items: [
        { to: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
        { to: "/statistiques", label: "Statistiques", icon: BarChart3 },
        { to: "/indicateurs", label: "Indicateurs", icon: Activity },
      ],
    },
    {
      section: "Ressources humaines",
      items: [
        { to: "/employes", label: "Employés", icon: Users },
        { to: "/presences", label: "Présences", icon: Clock },
        { to: "/absences", label: "Absences", icon: CalendarX2 },
        { to: "/gestion-conges", label: "Demandes de congé", icon: ClipboardCheck },
        { to: "/justifications", label: "Justifications", icon: FileText },
        { to: "/penalites", label: "Retards & pénalités", icon: AlertTriangle },
      ],
    },
    {
      section: "Paie & communication",
      items: [
        { to: "/fiche-paie", label: "Fiches de paie", icon: Receipt },
        { to: "/notifications", label: "Notifications", icon: Bell },
      ],
    },
  ],
  employe: [
    {
      section: "Mon espace",
      items: [
        { to: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
        { to: "/presences", label: "Ma présence", icon: Clock },
        { to: "/profil", label: "Mon profil", icon: UserCircle },
      ],
    },
    {
      section: "Mes démarches",
      items: [
        { to: "/conges", label: "Mes congés", icon: Plane },
        { to: "/absences", label: "Mes absences", icon: CalendarX2 },
        { to: "/justifications", label: "Mes justifications", icon: FileText },
      ],
    },
    {
      section: "Documents",
      items: [
        { to: "/fiche-paie", label: "Ma fiche de paie", icon: Receipt },
        { to: "/notifications", label: "Notifications", icon: Bell },
      ],
    },
  ],
};

const EXTRA_TITLES = {
  "/changer-mot-de-pass": "Sécurité du compte",
  "/conges": "Congés",
};

const roleLabel = (role) =>
  ({ admin: "Administrateur RH", rh: "Responsable RH", employe: "Employé" }[role] || role);

function initialsOf(user) {
  const a = (user?.prenom || "").trim()[0] || "";
  const b = (user?.nom || "").trim()[0] || "";
  return (a + b).toUpperCase() || "U";
}

function Brand({ compact = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 shadow-ring-primary">
        <Sparkles className="h-5 w-5 text-white" strokeWidth={2.4} />
      </div>
      {!compact && (
        <div className="leading-tight">
          <p className="font-display text-lg font-extrabold tracking-tight text-white">Nexora</p>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-primary-300/80">
            HR Suite
          </p>
        </div>
      )}
    </div>
  );
}

function SidebarContent({ user, onNavigate }) {
  const groups = NAV[user.role] || NAV.employe;
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center px-6">
        <Brand />
      </div>

      <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-4">
        {groups.map((group) => (
          <div key={group.section}>
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary-500">
              {group.section}
            </p>
            <div className="space-y-1">
              {group.items.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    [
                      "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                      isActive
                        ? "bg-white/10 text-white shadow-inner"
                        : "text-secondary-300 hover:bg-white/5 hover:text-white",
                    ].join(" ")
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={[
                          "absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-primary-400 transition-all duration-200",
                          isActive ? "opacity-100" : "opacity-0",
                        ].join(" ")}
                      />
                      <Icon
                        className={[
                          "h-[18px] w-[18px] shrink-0 transition-colors",
                          isActive ? "text-primary-300" : "text-secondary-400 group-hover:text-secondary-200",
                        ].join(" ")}
                        strokeWidth={2}
                      />
                      <span className="truncate">{label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="shrink-0 px-3 pb-5">
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 text-xs font-bold text-white">
            {initialsOf(user)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              {user.prenom} {user.nom}
            </p>
            <p className="truncate text-xs text-secondary-400">{roleLabel(user.role)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AppShell({ user, onLogout, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const location = useLocation();

  // Close overlays on route change
  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  // Close user menu on outside click / escape
  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const pageTitle = useMemo(() => {
    const flat = (NAV[user.role] || NAV.employe).flatMap((g) => g.items);
    const match = flat.find((i) => i.to === location.pathname);
    return match?.label || EXTRA_TITLES[location.pathname] || "Tableau de bord";
  }, [location.pathname, user.role]);

  return (
    <div className="min-h-screen bg-secondary-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 bg-secondary-950 bg-grid-slate lg:block">
        <SidebarContent user={user} />
      </aside>

      {/* Mobile sidebar + scrim */}
      <div
        className={[
          "fixed inset-0 z-50 lg:hidden",
          mobileOpen ? "pointer-events-auto" : "pointer-events-none",
        ].join(" ")}
      >
        <div
          className={[
            "absolute inset-0 bg-secondary-950/60 backdrop-blur-sm transition-opacity duration-300",
            mobileOpen ? "opacity-100" : "opacity-0",
          ].join(" ")}
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
        <aside
          className={[
            "absolute inset-y-0 left-0 w-72 bg-secondary-950 bg-grid-slate shadow-2xl transition-transform duration-300 ease-out",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          ].join(" ")}
        >
          <button
            onClick={() => setMobileOpen(false)}
            className="absolute right-3 top-4 rounded-lg p-2 text-secondary-400 hover:bg-white/10 hover:text-white"
            aria-label="Fermer le menu"
          >
            <X className="h-5 w-5" />
          </button>
          <SidebarContent user={user} onNavigate={() => setMobileOpen(false)} />
        </aside>
      </div>

      {/* Main column */}
      <div className="lg:pl-72">
        {/* Topbar */}
        <header className="sticky top-0 z-30 border-b border-secondary-200/80 bg-white/80 backdrop-blur-lg">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-secondary-600 hover:bg-secondary-100 lg:hidden"
              aria-label="Ouvrir le menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-wider text-secondary-400">
                Nexora HR Suite
              </p>
              <h1 className="truncate text-lg font-bold leading-tight text-secondary-900">
                {pageTitle}
              </h1>
            </div>

            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              {/* Search (decorative entry point) */}
              <div className="hidden items-center gap-2 rounded-xl border border-secondary-200 bg-secondary-50 px-3 py-2 text-sm text-secondary-400 md:flex">
                <Search className="h-4 w-4" />
                <span className="pr-8">Rechercher…</span>
              </div>

              <NavLink
                to="/notifications"
                className="relative rounded-xl border border-secondary-200 bg-white p-2.5 text-secondary-600 transition-colors hover:bg-secondary-50 hover:text-secondary-900"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-error-500 ring-2 ring-white" />
              </NavLink>

              {/* User menu */}
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2.5 rounded-xl border border-secondary-200 bg-white py-1.5 pl-1.5 pr-2.5 transition-colors hover:bg-secondary-50"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 text-xs font-bold text-white">
                    {initialsOf(user)}
                  </span>
                  <span className="hidden text-left leading-tight sm:block">
                    <span className="block text-sm font-semibold text-secondary-900">
                      {user.prenom}
                    </span>
                    <span className="block text-xs text-secondary-500">{roleLabel(user.role)}</span>
                  </span>
                  <ChevronDown
                    className={`hidden h-4 w-4 text-secondary-400 transition-transform sm:block ${
                      menuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-64 origin-top-right animate-scale-in overflow-hidden rounded-2xl border border-secondary-200 bg-white shadow-xl">
                    <div className="flex items-center gap-3 border-b border-secondary-100 px-4 py-3.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 text-sm font-bold text-white">
                        {initialsOf(user)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-secondary-900">
                          {user.prenom} {user.nom}
                        </p>
                        <p className="truncate text-xs text-secondary-500">{user.email}</p>
                      </div>
                    </div>
                    <div className="px-2 py-2">
                      <div className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-secondary-500">
                        <ShieldCheck className="h-4 w-4 text-success-600" />
                        {roleLabel(user.role)}
                      </div>
                      <button
                        onClick={onLogout}
                        className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-error-600 transition-colors hover:bg-error-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Se déconnecter
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div key={location.pathname} className="mx-auto max-w-7xl animate-slide-in-up">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
