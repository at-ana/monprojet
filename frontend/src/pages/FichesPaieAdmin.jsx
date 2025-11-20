import React, { useEffect, useState } from "react";
import API from "../api";

export default function FichesPaieAdmin({ user }) {
  const [fiches, setFiches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState("");
  const [generationLoading, setGenerationLoading] = useState(false);

  const loadFiches = async () => {
    setLoading(true);
    setErreur("");
    try {
      const res = await API.get("fiches_paie_liste/");
      setFiches(res.data);
    } catch (err) {
      console.error("Erreur chargement fiches:", err);
      setErreur("Erreur lors du chargement des fiches de paie.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFiches();
  }, []);

  const genererToutesFiches = async () => {
    if (!window.confirm("Voulez-vous générer les fiches de paie pour tous les employés ?")) {
      return;
    }
    setGenerationLoading(true);
    setErreur("");
    try {
      const response = await API.post("fichesdepaie/generer_toutes/");
      const { total, fiches_creees, fiches_mises_a_jour, erreurs } = response.data;
      let message = `${total} fiche${total > 1 ? "s" : ""} traitée${total > 1 ? "s" : ""} :\n- ${fiches_creees} créée${fiches_creees > 1 ? "s" : ""}\n- ${fiches_mises_a_jour} mise${fiches_mises_a_jour > 1 ? "s" : ""} à jour`;
      if (erreurs && erreurs.length > 0) {
        message += `\n\nErreurs :\n${erreurs.join("\n")}`;
      }
      alert(message);
      await loadFiches();
    } catch (err) {
      console.error("Erreur génération fiches:", err);
      let message = "Erreur lors de la génération des fiches.";
      if (err.response?.data?.error) {
        message += ` ${err.response.data.error}`;
      }
      setErreur(message);
      alert(message);
    } finally {
      setGenerationLoading(false);
    }
  };

  const genererFicheIndividuelle = async () => {
    const employeId = window.prompt("ID de l'employé pour générer une fiche de paie :");
    if (!employeId) return;
    setGenerationLoading(true);
    setErreur("");
    try {
      const response = await API.post("fichesdepaie/generer/", { employe: parseInt(employeId) });
      const { detail, created } = response.data;
      alert(`${detail}${created ? " (nouvelle fiche)" : " (fiche existante mise à jour)"}`);
      await loadFiches();
    } catch (err) {
      console.error("Erreur génération fiche:", err);
      let message = "Erreur lors de la génération de la fiche.";
      if (err.response?.status === 404) message = "Employé non trouvé.";
      else if (err.response?.status === 403) message = "Permission refusée.";
      else if (err.response?.data?.error) message += ` ${err.response.data.error}`;
      setErreur(message);
      alert(message);
    } finally {
      setGenerationLoading(false);
    }
  };

  const telechargerPDF = (ficheId) => {
    if (!ficheId) {
      alert("ID de fiche invalide.");
      return;
    }
    const url = `fiches_paie/${ficheId}/pdf/`;
    window.open(url, "_blank");
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Fiches de Paie - Administration</h1>

      <div className="mb-6 space-x-3">
        <button
          onClick={genererToutesFiches}
          disabled={generationLoading}
          className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
        >
          {generationLoading ? (
            <>
              <span className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
              Génération en cours...
            </>
          ) : (
            "Générer toutes les fiches"
          )}
        </button>

        <button
          onClick={genererFicheIndividuelle}
          disabled={generationLoading}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
        >
          Générer une fiche spécifique
        </button>
      </div>

      {erreur && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          {erreur}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2">Chargement...</span>
        </div>
      ) : fiches.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-600 text-lg">Aucune fiche de paie disponible.</p>
          <p className="text-gray-500 mt-2">Utilisez le bouton ci-dessus pour générer les fiches.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employé</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Salaire Brut</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Salaire Net</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {fiches.map((fiche) => (
                <tr key={fiche.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {fiche.employe_nom || fiche.employe?.nom || "Nom inconnu"} {fiche.employe_prenom || fiche.employe?.prenom || ""}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(fiche.mois).toLocaleDateString("fr-FR", { year: "numeric", month: "long" })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {fiche.salaire_brut?.toLocaleString() ?? "N/A"} €
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {fiche.salaire_net?.toLocaleString() ?? "N/A"} €
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => telechargerPDF(fiche.id)}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      Télécharger
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {fiches.length > 0 && (
        <div className="mt-4 text-sm text-gray-500">
          {fiches.length} fiche{fiches.length > 1 ? "s" : ""} trouvée{fiches.length > 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}

