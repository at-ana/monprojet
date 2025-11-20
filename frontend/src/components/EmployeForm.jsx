import React, { useState, useEffect } from "react";

export default function EmployeForm({ employe, onClose, onSave }) {
  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    date_naissance: "",
    poste: "",
    salaire: "",
    date_embauche: "",
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (employe) {
      setFormData({
        nom: employe.nom || "",
        prenom: employe.prenom || "",
        email: employe.email || "",
        telephone: employe.telephone || "",
        date_naissance: employe.date_naissance || "",
        poste: employe.poste || "",
        salaire: employe.salaire || "",
        date_embauche: employe.date_embauche || "",
      });
    }
  }, [employe]);

  const validate = () => {
    const errs = {};
    if (!formData.nom.trim()) errs.nom = "Nom requis";
    if (!formData.prenom.trim()) errs.prenom = "Prénom requis";
    if (!formData.email.trim()) errs.email = "Email requis";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errs.email = "Email invalide";
    if (!formData.telephone.trim()) errs.telephone = "Téléphone requis";
    if (!formData.date_naissance) errs.date_naissance = "Date de naissance requise";
    if (!formData.poste.trim()) errs.poste = "Poste requis";
    if (!formData.salaire || isNaN(formData.salaire)) errs.salaire = "Salaire invalide";
    if (!formData.date_embauche) errs.date_embauche = "Date d'embauche requise";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    // Envoie les données au parent
    onSave(formData);
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white p-6 rounded shadow-lg w-full max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold mb-4">
          {employe ? "Modifier un employé" : "Ajouter un employé"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Nom */}
          <div>
            <label className="block font-semibold mb-1" htmlFor="nom">
              Nom
            </label>
            <input
              type="text"
              id="nom"
              name="nom"
              value={formData.nom}
              onChange={handleChange}
              className="border w-full p-2 rounded"
            />
            {errors.nom && <p className="text-red-600 text-sm">{errors.nom}</p>}
          </div>

          {/* Prénom */}
          <div>
            <label className="block font-semibold mb-1" htmlFor="prenom">
              Prénom
            </label>
            <input
              type="text"
              id="prenom"
              name="prenom"
              value={formData.prenom}
              onChange={handleChange}
              className="border w-full p-2 rounded"
            />
            {errors.prenom && <p className="text-red-600 text-sm">{errors.prenom}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block font-semibold mb-1" htmlFor="email">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="border w-full p-2 rounded"
            />
            {errors.email && <p className="text-red-600 text-sm">{errors.email}</p>}
          </div>

          {/* Téléphone */}
          <div>
            <label className="block font-semibold mb-1" htmlFor="telephone">
              Téléphone
            </label>
            <input
              type="text"
              id="telephone"
              name="telephone"
              value={formData.telephone}
              onChange={handleChange}
              className="border w-full p-2 rounded"
            />
            {errors.telephone && <p className="text-red-600 text-sm">{errors.telephone}</p>}
          </div>

          {/* Date de naissance */}
          <div>
            <label className="block font-semibold mb-1" htmlFor="date_naissance">
              Date de naissance
            </label>
            <input
              type="date"
              id="date_naissance"
              name="date_naissance"
              value={formData.date_naissance}
              onChange={handleChange}
              className="border w-full p-2 rounded"
            />
            {errors.date_naissance && (
              <p className="text-red-600 text-sm">{errors.date_naissance}</p>
            )}
          </div>

          {/* Poste */}
          <div>
            <label className="block font-semibold mb-1" htmlFor="poste">
              Poste
            </label>
            <input
              type="text"
              id="poste"
              name="poste"
              value={formData.poste}
              onChange={handleChange}
              className="border w-full p-2 rounded"
            />
            {errors.poste && <p className="text-red-600 text-sm">{errors.poste}</p>}
          </div>

          {/* Salaire */}
          <div>
            <label className="block font-semibold mb-1" htmlFor="salaire">
              Salaire (MAD)
            </label>
            <input
              type="number"
              id="salaire"
              name="salaire"
              value={formData.salaire}
              onChange={handleChange}
              className="border w-full p-2 rounded"
              min="0"
            />
            {errors.salaire && <p className="text-red-600 text-sm">{errors.salaire}</p>}
          </div>

          {/* Date embauche */}
          <div>
            <label className="block font-semibold mb-1" htmlFor="date_embauche">
              Date d'embauche
            </label>
            <input
              type="date"
              id="date_embauche"
              name="date_embauche"
              value={formData.date_embauche}
              onChange={handleChange}
              className="border w-full p-2 rounded"
            />
            {errors.date_embauche && (
              <p className="text-red-600 text-sm">{errors.date_embauche}</p>
            )}
          </div>

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-gray-400 hover:bg-gray-100"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="bg-blue-700 text-white px-4 py-2 rounded hover:bg-blue-800"
            >
              {employe ? "Enregistrer" : "Ajouter"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

