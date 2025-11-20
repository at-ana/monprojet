import React, { useEffect, useState } from "react";
import API from "../api";

export default function FichesPaie({ user }) {
  const [fiches, setFiches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    const fetchFiches = async () => {
      setLoading(true);
      setErreur("");
      try {
        // Le backend filtre automatiquement par user non admin
        const res = await API.get("fiches_paie_liste/");
        setFiches(res.data);
      } catch (err) {
        console.error("Erreur chargement fiches :", err);
        setErreur("Erreur lors du chargement des fiches de paie.");
      }
      setLoading(false);
    };

    fetchFiches();
  }, []);

  const telechargerPDF = (ficheId) => {
    if (!ficheId) {
      alert("Fichier non disponible.");
      return;
    }
    const url = `fiches_paie/${ficheId}/pdf/`;
    window.open(url, "_blank");
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Mes Fiches de Paie</h1>

      {erreur && <p className="text-red-600 mb-4">{erreur}</p>}

      {loading ? (
        <p>Chargement...</p>
      ) : fiches.length === 0 ? (
        <p className="text-gray-600">Aucune fiche disponible.</p>
      ) : (
        <table className="table-auto w-full border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-200">
              <th className="border p-2">Date</th>
              <th className="border p-2">Salaire Brut</th>
              <th className="border p-2">Salaire Net</th>
              <th className="border p-2">Fichier</th>
            </tr>
          </thead>
          <tbody>
            {fiches.map((fiche) => (
              <tr key={fiche.id} className="hover:bg-gray-100">
                <td className="border p-2">
                  {new Date(fiche.mois).toLocaleDateString("fr-FR", { year: "numeric", month: "long" })}
                </td>
                <td className="border p-2">{fiche.salaire_brut?.toLocaleString()} €</td>
                <td className="border p-2">{fiche.salaire_net?.toLocaleString()} €</td>
                <td className="border p-2">
                  <button
                    onClick={() => telechargerPDF(fiche.id)}
                    className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                  >
                    Télécharger PDF
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

