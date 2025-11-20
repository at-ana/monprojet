import React, { useEffect, useState } from "react";
import API from "../api";

export default function DashboardEmploye({ user }) {
  const [donnees, setDonnees] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.employe_id) return;
    API.get(`employes/${user.employe_id}/dashboard/`)
      .then((res) => setDonnees(res.data))
      .catch(() => setError("Erreur de chargement des données"));
  }, [user]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!donnees) return <p>Chargement...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Mon tableau de bord</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold">Présences</h2>
          <p className="text-2xl">{donnees.total_presences}</p>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold">Absences</h2>
          <p className="text-2xl">{donnees.total_absences}</p>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold">Congés</h2>
          <p className="text-2xl">{donnees.total_conges}</p>
        </div>
      </div>

      <div className="mt-6 bg-white p-4 rounded shadow">
        <h2 className="text-lg font-semibold">Dernière fiche de paie</h2>
        <p>{donnees.dernier_fiche_paie || "Aucune"}</p>
      </div>
    </div>
  );
}

