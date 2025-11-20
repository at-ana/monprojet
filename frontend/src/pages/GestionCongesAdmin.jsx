import React, { useEffect, useState } from "react";
import API from "../api";

export default function GestionCongesAdmin() {
  const [conges, setConges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtreStatut, setFiltreStatut] = useState("en_attente");

  const loadConges = async () => {
    setLoading(true);
    try {
      const res = await API.get(`conges/?statut=${filtreStatut}`);
      setConges(res.data);
    } catch (err) {
      console.error("Erreur lors du chargement des congés :", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadConges();
  }, [filtreStatut]);

  const traiterDemande = async (id, statut) => {
    try {
      await API.post(`conges/${id}/valider/`, { statut });
      loadConges();
    } catch (error) {
      console.error("Erreur traitement congé :", error);
      alert("Erreur lors du traitement du congé.");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Validation des demandes de congé</h1>

      <div className="mb-4 flex space-x-4">
        <select
          value={filtreStatut}
          onChange={(e) => setFiltreStatut(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="en_attente">En attente</option>
          <option value="valide">Validés</option>
          <option value="refuse">Refusés</option>
          <option value="">Tous</option>
        </select>
      </div>

      {loading ? (
        <p>Chargement...</p>
      ) : conges.length === 0 ? (
        <p>Aucune demande de congé.</p>
      ) : (
        <table className="table-auto w-full border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-200">
              <th className="border p-2">Employé</th>
              <th className="border p-2">Début</th>
              <th className="border p-2">Fin</th>
              <th className="border p-2">Motif</th>
              <th className="border p-2">Statut</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {conges.map((c) => (
              <tr key={c.id} className="hover:bg-gray-100">
                <td className="border p-2">
                  {c.employe_nom} {c.employe_prenom}
                </td>
                <td className="border p-2">{c.date_debut}</td>
                <td className="border p-2">{c.date_fin}</td>
                <td className="border p-2">{c.motif}</td>
                <td className="border p-2 capitalize">
                  <span className={`px-2 py-1 rounded ${
                    c.statut === "valide"
                      ? "bg-green-100 text-green-800"
                      : c.statut === "refuse"
                      ? "bg-red-100 text-red-800"
                      : "bg-yellow-100 text-yellow-800"
                  }`}>
                    {c.statut}
                  </span>
                </td>
                <td className="border p-2">
                  {c.statut === "en_attente" && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => traiterDemande(c.id, "valide")}
                        className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                      >
                        Valider
                      </button>
                      <button
                        onClick={() => traiterDemande(c.id, "refuse")}
                        className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                      >
                        Refuser
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

