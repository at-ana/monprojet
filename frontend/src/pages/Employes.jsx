import React, { useEffect, useState } from "react";
import API from "../api";

export default function Employes({ user }) {
  const [employes, setEmployes] = useState([]);
  const [form, setForm] = useState({
    id: null,
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    date_naissance: "",
    poste: "",
    salaire: "",
    date_embauche: "",
  });
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  const loadEmployes = async () => {
    try {
      const res = await API.get("employes/");
      setEmployes(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadEmployes();
  }, []);

  const openAddForm = () => {
    setForm({
      id: null,
      nom: "",
      prenom: "",
      email: "",
      telephone: "",
      date_naissance: "",
      poste: "",
      salaire: "",
      date_embauche: "",
    });
    setError("");
    setShowForm(true);
  };

  const openEditForm = (emp) => {
    setForm({
      id: emp.id,
      nom: emp.nom,
      prenom: emp.prenom,
      email: emp.email,
      telephone: emp.telephone,
      date_naissance: emp.date_naissance,
      poste: emp.poste,
      salaire: emp.salaire,
      date_embauche: emp.date_embauche,
    });
    setError("");
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Voulez-vous vraiment supprimer cet employé ?")) {
      try {
        await API.delete(`employes/${id}/`);
        loadEmployes();
      } catch (err) {
        alert("Erreur lors de la suppression.");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (form.id) {
        await API.put(`employes/${form.id}/`, form);
      } else {
        await API.post("employes/", form);
      }
      setShowForm(false);
      loadEmployes();
    } catch (err) {
      setError("Erreur lors de l'enregistrement.");
    }
  };

  if (user.role !== "admin" && user.role !== "rh") {
    return <p className="text-center text-red-600">Accès refusé.</p>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Gestion des Employés</h1>
      <button onClick={openAddForm} className="mb-4 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
        Ajouter un employé
      </button>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow mb-6 max-w-lg">
          <h2 className="text-xl mb-4">{form.id ? "Modifier" : "Ajouter"} un employé</h2>
          {error && <p className="mb-2 text-red-600">{error}</p>}
          <input
            type="text"
            placeholder="Nom"
            value={form.nom}
            onChange={(e) => setForm({ ...form, nom: e.target.value })}
            required
            className="border p-2 mb-3 w-full"
          />
          <input
            type="text"
            placeholder="Prénom"
            value={form.prenom}
            onChange={(e) => setForm({ ...form, prenom: e.target.value })}
            required
            className="border p-2 mb-3 w-full"
          />
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            className="border p-2 mb-3 w-full"
          />
          <input
            type="tel"
            placeholder="Téléphone"
            value={form.telephone}
            onChange={(e) => setForm({ ...form, telephone: e.target.value })}
            className="border p-2 mb-3 w-full"
          />
          <input
            type="date"
            placeholder="Date de naissance"
            value={form.date_naissance}
            onChange={(e) => setForm({ ...form, date_naissance: e.target.value })}
            className="border p-2 mb-3 w-full"
          />
          <input
            type="text"
            placeholder="Poste"
            value={form.poste}
            onChange={(e) => setForm({ ...form, poste: e.target.value })}
            className="border p-2 mb-3 w-full"
          />
          <input
            type="number"
            placeholder="Salaire"
            value={form.salaire}
            onChange={(e) => setForm({ ...form, salaire: e.target.value })}
            className="border p-2 mb-3 w-full"
          />
          <input
            type="date"
            placeholder="Date d'embauche"
            value={form.date_embauche}
            onChange={(e) => setForm({ ...form, date_embauche: e.target.value })}
            className="border p-2 mb-3 w-full"
          />
          <div className="flex justify-end">
            <button type="button" onClick={() => setShowForm(false)} className="mr-4 px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">
              Annuler
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              {form.id ? "Modifier" : "Ajouter"}
            </button>
          </div>
        </form>
      )}

      <table className="table-auto w-full border-collapse border border-gray-300">
        <thead>
          <tr className="bg-gray-200">
            <th className="border border-gray-300 p-2">Nom</th>
            <th className="border border-gray-300 p-2">Prénom</th>
            <th className="border border-gray-300 p-2">Email</th>
            <th className="border border-gray-300 p-2">Téléphone</th>
            <th className="border border-gray-300 p-2">Date Naissance</th>
            <th className="border border-gray-300 p-2">Poste</th>
            <th className="border border-gray-300 p-2">Salaire</th>
            <th className="border border-gray-300 p-2">Date Embauche</th>
            <th className="border border-gray-300 p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {employes.map((emp) => (
            <tr key={emp.id} className="hover:bg-gray-100">
              <td className="border border-gray-300 p-2">{emp.nom}</td>
              <td className="border border-gray-300 p-2">{emp.prenom}</td>
              <td className="border border-gray-300 p-2">{emp.email}</td>
              <td className="border border-gray-300 p-2">{emp.telephone}</td>
              <td className="border border-gray-300 p-2">{emp.date_naissance}</td>
              <td className="border border-gray-300 p-2">{emp.poste}</td>
              <td className="border border-gray-300 p-2">{emp.salaire}</td>
              <td className="border border-gray-300 p-2">{emp.date_embauche}</td>
              <td className="border border-gray-300 p-2">
                <button onClick={() => openEditForm(emp)} className="mr-2 text-blue-600 hover:underline">
                  Modifier
                </button>
                <button onClick={() => handleDelete(emp.id)} className="text-red-600 hover:underline">
                  Supprimer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

