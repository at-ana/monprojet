import React, { useEffect, useState } from "react";
import API from "../api";

export default function Justifications({ user }) {
  const [absences, setAbsences] = useState([]);
  const [justifText, setJustifText] = useState("");
  const [fichier, setFichier] = useState(null);
  const [absenceId, setAbsenceId] = useState(null);
  const [filtre, setFiltre] = useState("non_justifiee");

  const fetchAbsences = async () => {
    try {
      const res = await API.get("absences/");
      setAbsences(res.data);
    } catch (err) {
      console.error("Erreur chargement absences", err);
    }
  };

  useEffect(() => {
    fetchAbsences();
  }, []);

  const envoyerJustification = async () => {
    if (!absenceId || !justifText) {
      alert("Veuillez remplir tous les champs.");
      return;
    }

    const formData = new FormData();
    formData.append("justification", justifText);
    if (fichier) formData.append("fichier", fichier);

    try {
      await API.post(`absences/${absenceId}/justifier/`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("Justification envoyée !");
      setJustifText("");
      setFichier(null);
      setAbsenceId(null);
      fetchAbsences();
    } catch (err) {
      console.error("Erreur justification", err);
      alert("Erreur lors de l'envoi");
    }
  };

  const absencesFiltrees = absences.filter((a) => {
    if (user.role === "admin") return true;
    if (filtre === "non_justifiee") return !a.justifiee;
    if (filtre === "justifiee") return a.justifiee;
    return true;
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">
        {user.role === "admin" ? "Toutes les Justifications" : "Mes Absences à Justifier"}
      </h1>

      {user.role === "employe" && (
        <div className="mb-4">
          <label className="mr-2 font-medium">Filtrer :</label>
          <select
            value={filtre}
            onChange={(e) => setFiltre(e.target.value)}
            className="border p-2 rounded"
          >
            <option value="non_justifiee">Non justifiées</option>
            <option value="justifiee">Justifiées</option>
            <option value="toutes">Toutes</option>
          </select>
        </div>
      )}

      <table className="table-auto w-full border-collapse border border-gray-300 mb-6">
        <thead className="bg-gray-200">
          <tr>
            <th className="border p-2">Date</th>
            <th className="border p-2">Motif</th>
            <th className="border p-2">Justifiée</th>
            <th className="border p-2">Action</th>
          </tr>
        </thead>
        <tbody>
          {absencesFiltrees.map((a) => (
            <tr key={a.id} className="hover:bg-gray-100">
              <td className="border p-2">{a.date}</td>
              <td className="border p-2">{a.motif || "-"}</td>
              <td className="border p-2">{a.justifiee ? "Oui" : "Non"}</td>
              <td className="border p-2">
                {user.role === "employe" && !a.justifiee && (
                  <button
                    onClick={() => setAbsenceId(a.id)}
                    className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                  >
                    Justifier
                  </button>
                )}
                {a.justification && (
                  <a
                    href={a.fichier}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-700 underline ml-2"
                  >
                    Voir pièce
                  </a>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {absenceId && (
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-300 max-w-md">
          <h2 className="text-lg font-bold mb-2">Justifier l'absence #{absenceId}</h2>
          <textarea
            value={justifText}
            onChange={(e) => setJustifText(e.target.value)}
            placeholder="Motif de justification"
            className="w-full p-2 border rounded mb-3"
            rows={3}
          />
          <input
            type="file"
            onChange={(e) => setFichier(e.target.files[0])}
            className="mb-3"
          />
          <div className="space-x-2">
            <button
              onClick={envoyerJustification}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              Envoyer
            </button>
            <button
              onClick={() => setAbsenceId(null)}
              className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
            >
              Annuler
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

