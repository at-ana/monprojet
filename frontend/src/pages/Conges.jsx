import React, { useEffect, useState } from "react";
import API from "../api";

export default function Conges({ user }) {
  const [conges, setConges] = useState([]);
  const [filtreDebut, setFiltreDebut] = useState("");
  const [filtreFin, setFiltreFin] = useState("");
  const [solde, setSolde] = useState(null);

  const [formVisible, setFormVisible] = useState(false);
  const [formData, setFormData] = useState({
    date_debut: "",
    date_fin: "",
    motif: "",
  });

  const loadConges = async () => {
    try {
      const res = await API.get("conges/");
      let data = res.data;
      if (filtreDebut) data = data.filter(c => c.date_debut >= filtreDebut);
      if (filtreFin) data = data.filter(c => c.date_fin <= filtreFin);
      setConges(data);
    } catch (err) {
      console.error("Erreur chargement congés", err);
    }
  };

  const loadSolde = async () => {
    try {
      const res = await API.get(`employes/${user.employe_id || user.id}/`);
      setSolde(res.data.solde_conges);
    } catch (err) {
      console.error("Erreur chargement solde", err);
    }
  };

  const envoyerDemande = async () => {
    try {
      await API.post("conges/", {
        ...formData,
        employe: user.employe_id || user.id,
        type_conge: "annuel",
        statut: "en_attente"
      });
      setFormData({ date_debut: "", date_fin: "", motif: "" });
      setFormVisible(false);
      loadConges();
      loadSolde();
    } catch (err) {
      alert("Erreur lors de la demande de congé.");
      console.error(err);
    }
  };

  useEffect(() => {
    loadConges();
    if (user.role === "employe") {
      loadSolde();
    }
  }, [filtreDebut, filtreFin]);
  
  const supprimerConge = async (id) => {
  if (!window.confirm("Voulez-vous vraiment supprimer cette demande ?")) return;
  try {
    await API.delete(`conges/${id}/`);
    loadConges(); // recharger les données
  } catch (err) {
    alert("Erreur lors de la suppression");
    console.error(err);
  }
};

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Mes congés</h1>
        {user.role === "employe" && (
          <button
            onClick={() => setFormVisible(!formVisible)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            {formVisible ? "Annuler" : "Demander un congé"}
          </button>
        )}
      </div>

      {formVisible && (
        <div className="bg-white p-4 rounded shadow mb-6">
          <h2 className="text-lg font-semibold mb-2">Demande de congé</h2>
          <p className="text-sm text-gray-600 mb-3">
            Solde restant : <strong>{solde ?? "..."}</strong> jours
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <input
              type="date"
              value={formData.date_debut}
              onChange={(e) => setFormData({ ...formData, date_debut: e.target.value })}
              className="border p-2 rounded"
              placeholder="Date début"
            />
            <input
              type="date"
              value={formData.date_fin}
              onChange={(e) => setFormData({ ...formData, date_fin: e.target.value })}
              className="border p-2 rounded"
              placeholder="Date fin"
            />
          </div>

          <textarea
            rows={3}
            value={formData.motif}
            onChange={(e) => setFormData({ ...formData, motif: e.target.value })}
            className="w-full border p-2 rounded mb-3"
            placeholder="Motif"
          />

          <button
            onClick={envoyerDemande}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            Soumettre
          </button>
        </div>
      )}

      {/* Filtres */}
      <div className="flex flex-wrap gap-4 mb-4">
        <div>
          <label className="block text-sm mb-1">Date début</label>
          <input
            type="date"
            value={filtreDebut}
            onChange={(e) => setFiltreDebut(e.target.value)}
            className="border p-2 rounded"
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Date fin</label>
          <input
            type="date"
            value={filtreFin}
            onChange={(e) => setFiltreFin(e.target.value)}
            className="border p-2 rounded"
          />
        </div>
        <button
          onClick={() => {
            setFiltreDebut("");
            setFiltreFin("");
          }}
          className="self-end bg-gray-300 px-3 py-1 rounded hover:bg-gray-400"
        >
          Réinitialiser
        </button>
      </div>

      {/* Tableau de congés */}
      <table className="table-auto w-full border-collapse border border-gray-300">
        <thead className="bg-gray-200">
          <tr>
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
              
              <td className="border p-2">{c.date_debut}</td>
              <td className="border p-2">{c.date_fin}</td>
              <td className="border p-2">{c.motif}</td>
              <td className="border p-2">
                <span className={`px-2 py-1 rounded text-sm ${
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
    <button
      onClick={() => supprimerConge(c.id)}
      className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
    >
      Supprimer
    </button>
  )}
</td>

            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

