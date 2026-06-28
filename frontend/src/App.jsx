import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Employes from "./pages/Employes";
import Absences from "./pages/Absences";
import Justifications from "./pages/Justifications";
import Conges from "./pages/Conges";
import Presences from "./pages/Presences";
import Notifications from "./pages/Notifications";
import Penalites from "./pages/Penalites";
import FichePaie from "./pages/FichesPaie";
import Profil from "./pages/Profil";
import ChangePassword from "./pages/ChangePassword";
import Statistiques from "./pages/Statistiques";
import GestionCongesAdmin from "./pages/GestionCongesAdmin";
import IndicateursGlobaux from "./pages/IndicateursGlobaux";
import DashboardEmploye from "./pages/DashboardEmploye";
import "./App.css";
import AppShell from "./components/AppShell";
import { ToastContainer } from "./components/ui";

export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const u = localStorage.getItem("user");
    if (u) setUser(JSON.parse(u));
  }, []);

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    setUser(null);
  };

  if (!user) return <Login onLogin={setUser} />;

  const RequireRole = ({ roles, children }) => {
    if (!roles.includes(user.role)) return <Navigate to="/" replace />;
    return children;
  };

  return (
    <Router>
      <ToastContainer />
      <AppShell user={user} onLogout={logout}>
        <Routes>
            <Route path="/dashboard" element={
  user.role === "employe" 
    ? <DashboardEmploye user={user} /> 
    : <Dashboard user={user} />
} />
            <Route path="/employes" element={<RequireRole roles={["admin"]}><Employes user={user} /></RequireRole>} />
            <Route path="/statistiques" element={<RequireRole roles={["admin"]}><Statistiques user={user} /></RequireRole>} />
            <Route path="/profil" element={<RequireRole roles={["employe"]}><Profil user={user} /></RequireRole>} />
            <Route path="/changer-mot-de-pass" element={<RequireRole roles={["employe"]}><ChangePassword user={user} /></RequireRole>} /> 
            <Route path="/indicateurs"element={<RequireRole roles={["admin"]}><IndicateursGlobaux user={user} /></RequireRole>}/>
            <Route path="/gestion-conges" element={<RequireRole roles={["admin"]}><GestionCongesAdmin /></RequireRole>}/>
              
            {/* Routes accessibles à admin et employe mais filtrées dans le composant */}
            <Route path="/conges" element={<RequireRole roles={["admin", "employe"]}><Conges user={user} /></RequireRole>} />
            <Route path="/presences" element={<RequireRole roles={["admin", "employe"]}><Presences user={user} /></RequireRole>} />
           
            <Route path="/absences" element={<RequireRole roles={["admin", "employe"]}><Absences user={user} /></RequireRole>} />
            <Route path="/justifications" element={<RequireRole roles={["admin", "employe"]}><Justifications user={user} /></RequireRole>} />
            <Route path="/penalites" element={<RequireRole roles={["admin"]}><Penalites user={user} /></RequireRole>} />
            <Route path="/notifications" element={<RequireRole roles={["admin", "employe"]}><Notifications user={user} /></RequireRole>} />
            <Route path="/fiche-paie" element={<RequireRole roles={["admin", "employe"]}><FichePaie user={user} /></RequireRole>} />
           

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AppShell>
    </Router>
  );
}

