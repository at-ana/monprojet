import React, { useEffect, useState } from "react";
import API from "../api";

export default function Absences({ user }) {
  const [absences, setAbsences] = useState([]);
  const [motif, setMotif] = useState("");
  const [date, setDate] = useState("");
  const [erreur, setErreur] = useState("");

  const chargerAbsences = async () => {
    try {
      const url = user.role === "admin" ? "absences/" : "mes-absences/";
      const res = await API.get(url);
      setAbsences(res.data);
    } catch (err) {
      console.error(err);
      setErreur("Impossible de charger les absences.");
    }
  };

  const ajouterAbsence = async () => {
    try {
      await API.post("absences/", {
        date,
        motif,
      });
      setMotif("");
      setDate("");
      chargerAbsences();
    } catch (err) {
      setErreur("Erreur lors de l'ajout de l'absence.");
    }
  };

  const validerAbsence = async (id, statut) => {
    try {
      await API.patch(`absences/${id}/justifier/`, { statut });
      chargerAbsences();
    } catch (err) {
      console.error("Erreur validation:", err);
    }
  };

  useEffect(() => {
    chargerAbsences();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Absences</h1>

      {user.role === "employe" && (
        <div className="mb-6 bg-gray-50 p-4 rounded shadow">
          <h2 className="text-lg font-semibold mb-2">Nouvelle absence</h2>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border p-2 rounded mr-2"
          />
          <input
            type="text"
            value={motif}
            onChange={(e) => setMotif(e.target.value)}
            placeholder="Motif"
            className="border p-2 rounded mr-2"
          />
          <button
            onClick={ajouterAbsence}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Ajouter
          </button>
        </div>
      )}

      {erreur && <p className="text-red-600 mb-4">{erreur}</p>}

      <table className="table-auto w-full border-collapse border border-gray-300">
        <thead className="bg-gray-200">
          <tr>
            {user.role === "admin" && <th className="border p-2">Employé</th>}
            <th className="border p-2">Date</th>
            <th className="border p-2">Motif</th>
            <th className="border p-2">Statut</th>
            {user.role === "admin" && <th className="border p-2">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {absences.map((a) => (
            <tr key={a.id} className="hover:bg-gray-100">
              {user.role === "admin" && (
                <td className="border p-2">{a.employe_nom} {a.employe_prenom}</td>
              )}
              <td className="border p-2">{a.date}</td>
              <td className="border p-2">{a.motif}</td>
              <td className="border p-2">
                <span className={`px-2 py-1 rounded ${
                  a.statut === "justifie" ? "bg-green-100 text-green-800" :
                  a.statut === "non_justifie" ? "bg-red-100 text-red-800" :
                  "bg-yellow-100 text-yellow-800"
                }`}>
                  {a.statut}
                </span>
              </td>
              {user.role === "admin" && a.statut === "en_attente" && (
                <td className="border p-2">
                  <button
                    onClick={() => validerAbsence(a.id, "justifie")}
                    className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 mr-2"
                  >
                    Justifier
                  </button>
                  <button
                    onClick={() => validerAbsence(a.id, "non_justifie")}
                    className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                  >
                    Refuser
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

