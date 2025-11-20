import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from "react-router-dom";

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
import Navbar from "./components/Navbar";
import "./Navbar.css";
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
      <div className="min-h-screen flex flex-col">
        <nav className="bg-blue-700 text-white p-4 flex justify-between items-center">
          <div className="space-x-4">
            <Link className="hover:underline" to="/">Dashboard</Link>

            {user.role === "admin" && (
              <>
                <Link className="hover:underline" to="/employes">Employés</Link>
                
                <Link className="hover:underline" to="/presences">Présences</Link>
                <Link className="hover:underline" to="/absences">Absences</Link>
                <Link className="hover:underline" to="/justifications">Justifications</Link>
                <Link className="hover:underline" to="/penalites">Retards</Link>
                <Link className="hover:underline" to="/notifications">Notifications</Link>
                <Link to="/statistiques" className="hover:underline">Statistiques</Link>
                <Link className="hover:underline" to="/indicateurs">Indicateurs</Link>
                <Link className="hover:underline" to="/gestion-conges">Demandes de congé</Link>
                <Link className="hover:underline" to="/fiche-paie">Fiches de paie</Link>
              </>
            )}

            {user.role === "employe" && (
              <>
                <Link className="hover:underline" to="/presences">Ma présence</Link>
                <Link className="hover:underline" to="/conges">Mes congés</Link>
                <Link className="hover:underline" to="/justifications">Mes justifications</Link>
                <Link className="hover:underline" to="/absences">Mes absences</Link>
                <Link className="hover:underline" to="/profil">Mon profile</Link>
                <Link className="hover:underline" to="/notifications">Notifications</Link>
                <Link className="hover:underline" to="/fiche-paie">Ma fiche de paie</Link>
                
              </>
           
            )}
          </div>
          <div>
            Bonjour, {user.nom} {user.prenom} ({user.role}){" "}
            <button onClick={logout} className="ml-4 bg-red-600 px-3 py-1 rounded hover:bg-red-700">Déconnexion</button>
          </div>
        </nav>

        <main className="flex-grow p-6 bg-gray-50">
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
           

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

