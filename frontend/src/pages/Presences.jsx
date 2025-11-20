import React, { useEffect, useState } from "react";
import API from "../api";

export default function Presences({ user }) {
  const [presences, setPresences] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const loadPresences = async () => {
  try {
    const res = await API.get("presences/");
    setPresences(res.data);
  } catch (err) {
    console.error(err);
  }
};

  useEffect(() => {
    loadPresences();
  }, []);

  const markPresence = async (type) => {
    setLoading(true);
    setMessage("");
    try {
      await API.post("presences/", {}); // Aucune donnée nécessaire
      setMessage("Présence enregistrée");
      loadPresences();
    } catch (err) {
      setMessage("Erreur: " + (err.response?.data?.detail || "Veuillez réessayer"));
    }
    setLoading(false);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Présences</h1>

      {user.role === "employe" && (
        <div className="mb-4 space-x-4">
          <button
            onClick={() => markPresence("arrivee")}
            disabled={loading}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Marquer arrivée
          </button>
          <button
            onClick={() => markPresence("depart")}
            disabled={loading}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Marquer départ
          </button>
        </div>
      )}

      {message && <p className="mb-4 text-green-700">{message}</p>}

      <table className="table-auto w-full border-collapse border border-gray-300">
        <thead className="bg-gray-200">
          <tr>
            <th className="border p-2">Employé</th>
            <th className="border p-2">Date</th>
            <th className="border p-2">Heure arrivée</th>
            <th className="border p-2">Heure départ</th>
            <th className="border p-2">Durée travail</th>
            <th className="border p-2">Retard</th>
          </tr>
        </thead>
        <tbody>
          {presences.map((p) => (
            <tr key={p.id} className="hover:bg-gray-100">
              <td className="border p-2">{p.employe_nom}</td>
              <td className="border p-2">{p.date}</td>
              <td className="border p-2">{p.heure_arrivee || "-"}</td>
              <td className="border p-2">{p.heure_depart || "-"}</td>
              <td className="border p-2">{p.duree_travail || "-"}</td>
              <td className="border p-2">{p.est_retard ? "Oui" : "Non"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

