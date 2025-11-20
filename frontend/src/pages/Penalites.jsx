import React, { useEffect, useState } from "react";
import API from "../api";

export default function Penalites({ user }) {
  const [penalites, setPenalites] = useState([]);
  const [mois, setMois] = useState(new Date().getMonth() + 1);
  const [annee, setAnnee] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);
  const [erreur, setErreur] = useState("");

  const chargerPenalites = async () => {
    setLoading(true);
    setErreur("");
    try {
      const res = await API.get(`dashboard/statistiques/?mois=${mois}&annee=${annee}`);
      setPenalites(res.data);
    } catch (err) {
      setErreur("Erreur lors du chargement des pénalités.");
    }
    setLoading(false);
  };

  useEffect(() => {
    chargerPenalites();
  }, [mois, annee]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Pénalités pour retards</h1>

      <div className="flex gap-4 mb-6">
        <select
          value={mois}
          onChange={(e) => setMois(parseInt(e.target.value))}
          className="border p-2 rounded"
        >
          {[...Array(12)].map((_, i) => (
            <option key={i + 1} value={i + 1}>
              {new Date(0, i).toLocaleString("fr-FR", { month: "long" })}
            </option>
          ))}
        </select>

        <input
          type="number"
          value={annee}
          onChange={(e) => setAnnee(parseInt(e.target.value))}
          className="border p-2 rounded w-24"
          min="2000"
        />

        <button
          onClick={chargerPenalites}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Rechercher
        </button>
      </div>

      {erreur && <p className="text-red-600 mb-4">{erreur}</p>}
      {loading ? (
        <p>Chargement...</p>
      ) : (
        <table className="table-auto w-full border-collapse border border-gray-300">
          <thead className="bg-gray-200">
            <tr>
              <th className="border p-2">Nom</th>
              <th className="border p-2">Prénom</th>
              <th className="border p-2">Nombre de retards</th>
            </tr>
          </thead>
          <tbody>
            {penalites.map((p) => (
              <tr key={p.id} className="hover:bg-gray-100">
                <td className="border p-2">{p.nom}</td>
                <td className="border p-2">{p.prenom}</td>
                <td className="border p-2">{p.nb_retards}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

