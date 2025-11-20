import React, { useEffect, useState } from "react";
import API from "../api";

export default function Profil({ user }) {
  const [profil, setProfil] = useState(null);

  const loadProfil = async () => {
    try {
      const res = await API.get("mon-espace/");
      setProfil(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user?.role === "employe") {
      loadProfil();
    }
  }, [user]);

  if (!profil) return <p>Chargement...</p>;

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded shadow">
      <h1 className="text-2xl font-bold mb-6">Mon Profil</h1>

      <div className="space-y-3">
        <p><strong>Nom :</strong> {profil.nom}</p>
        <p><strong>Prénom :</strong> {profil.prenom}</p>
        <p><strong>Poste :</strong> {profil.poste}</p>
        <p><strong>Email :</strong> {user.email}</p>
        <p><strong>Téléphone :</strong> {profil.telephone}</p>
        <p><strong>Date d'embauche :</strong> {profil.date_embauche}</p>
        <p><strong>Salaire :</strong> {profil.salaire} DH</p>
      </div>
    </div>
  );
}

