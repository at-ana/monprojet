import React, { useEffect, useState } from "react";
import API from "../api";

export default function Statistiques({ user }) {
  const [mois, setMois] = useState(new Date().getMonth() + 1); // Mois courant
  const [annee, setAnnee] = useState(new Date().getFullYear()); // Année courante
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [erreur, setErreur] = useState("");

  const chargerStats = async () => {
    setLoading(true);
    setErreur("");
    try {
      const res = await API.get(`dashboard/statistiques/?mois=${mois}&annee=${annee}`);
      setStats(res.data);
    } catch (err) {
      setErreur("Erreur lors du chargement des statistiques.");
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user?.role === "admin") {
      chargerStats();
    }
  }, [mois, annee]);

  if (user?.role !== "admin") {
    return <p className="text-red-600 text-center">Accès réservé à l'administrateur.</p>;
  }

  return (
 <div>
      <h1 className="text-2xl font-bold mb-4">Statistiques Mensuelles des Employés</h1>

      {/* ... sélecteurs ... */}

      <table className="table-auto w-full border-collapse border border-gray-300">
        <thead className="bg-gray-200">
          <tr>
            <th className="border border-gray-300 p-2">Nom</th>
            <th className="border border-gray-300 p-2">Prénom</th>
            <th className="border border-gray-300 p-2">Heures travaillées</th>
            <th className="border border-gray-300 p-2">Retards</th>
            <th className="border border-gray-300 p-2">Absences</th>
          </tr>
        </thead>
        <tbody>
          {stats.map((emp) => (
            <tr key={emp.id} className="hover:bg-gray-100">
              <td className="border border-gray-300 p-2">{emp.nom}</td>
              <td className="border border-gray-300 p-2">{emp.prenom}</td>
              <td className="border border-gray-300 p-2">
                {emp.heures_totales ? (
                  `${Math.floor(emp.heures_totales / 3600)}h ${Math.floor((emp.heures_totales % 3600) / 60)}min`
                ) : '0h'}
              </td>
              <td className="border border-gray-300 p-2">{emp.nb_retards}</td>
              <td className="border border-gray-300 p-2">{emp.nb_absences}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

