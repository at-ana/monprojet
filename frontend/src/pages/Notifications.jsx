import React, { useEffect, useState } from "react";
import API from "../api";

export default function Notifications({ user }) {
  const [notifications, setNotifications] = useState([]);
  const [titre, setTitre] = useState("");
  const [contenu, setContenu] = useState("");
  const [message, setMessage] = useState("");
  const [nonLues, setNonLues] = useState(0);

  // Etats pour l'édition
  const [editingId, setEditingId] = useState(null);
  const [editTitre, setEditTitre] = useState("");
  const [editContenu, setEditContenu] = useState("");

  const chargerNotifications = async () => {
    try {
      const res = await API.get("annonces/");
      setNotifications(res.data);

      const nonLuesCount = res.data.filter(
        (notif) => !(notif.vue_par_ids || []).includes(user.id)
      ).length;
      setNonLues(nonLuesCount);
    } catch (err) {
      console.error("Erreur chargement annonces", err);
    }
  };

  const creerAnnonce = async () => {
    if (!titre || !contenu) {
      setMessage("❌ Veuillez remplir le titre et le contenu.");
      return;
    }
    try {
      await API.post("annonces/create/", { titre, contenu });
      setTitre("");
      setContenu("");
      setMessage("✅ Annonce envoyée !");
      await chargerNotifications();
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      console.error("Erreur création annonce", err);
      if (err.response?.data) {
        const errors = err.response.data;
        const errorMessages = Object.entries(errors)
          .map(([field, messages]) => `${field} : ${messages.join(", ")}`)
          .join(" | ");
        setMessage(`❌ Erreur lors de l'envoi : ${errorMessages}`);
      } else {
        setMessage("❌ Erreur lors de l'envoi.");
      }
    }
  };

  const supprimerAnnonce = async (id) => {
    if (!window.confirm("Confirmer la suppression ?")) return;
    try {
      await API.delete(`annonces/${id}/delete/`);
      setMessage("✅ Annonce supprimée.");
      await chargerNotifications();
      setTimeout(() => setMessage(""), 2000);
    } catch (err) {
      console.error("Erreur suppression annonce", err);
      setMessage("❌ Échec de la suppression.");
    }
  };

  // Fonction pour commencer l'édition
  const commencerEdition = (notif) => {
    setEditingId(notif.id);
    setEditTitre(notif.titre);
    setEditContenu(notif.contenu);
    setMessage("");
  };

  // Fonction pour annuler l'édition
  const annulerEdition = () => {
    setEditingId(null);
    setEditTitre("");
    setEditContenu("");
    setMessage("");
  };

  // Fonction pour enregistrer la modification
  const modifierAnnonce = async () => {
    if (!editTitre || !editContenu) {
      setMessage("❌ Veuillez remplir le titre et le contenu.");
      return;
    }
    try {
      await API.put(`annonces/${editingId}/update/`, {
        titre: editTitre,
        contenu: editContenu,
      });
      setMessage("✅ Annonce modifiée !");
      setEditingId(null);
      setEditTitre("");
      setEditContenu("");
      await chargerNotifications();
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      console.error("Erreur modification annonce", err);
      setMessage("❌ Erreur lors de la modification.");
    }
  };

  useEffect(() => {
    chargerNotifications();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">
        Notifications{" "}
        {nonLues > 0 && (
          <span className="ml-2 inline-block bg-red-600 text-white text-sm px-2 py-0.5 rounded-full">
            {nonLues}
          </span>
        )}
      </h1>

      {user.role === "admin" && (
        <div className="mb-6 bg-white p-4 rounded shadow">
          {editingId ? (
            <>
              <h2 className="text-lg font-semibold mb-2">Modifier la notification</h2>
              <input
                type="text"
                placeholder="Titre"
                value={editTitre}
                onChange={(e) => setEditTitre(e.target.value)}
                className="w-full border rounded p-2 mb-2"
              />
              <textarea
                value={editContenu}
                onChange={(e) => setEditContenu(e.target.value)}
                className="w-full border rounded p-2 mb-2"
                rows={3}
                placeholder="Contenu de la notification"
              />
              <button
                onClick={modifierAnnonce}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 mr-2"
              >
                Enregistrer
              </button>
              <button
                onClick={annulerEdition}
                className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
              >
                Annuler
              </button>
            </>
          ) : (
            <>
              <h2 className="text-lg font-semibold mb-2">Nouvelle notification</h2>
              <input
                type="text"
                placeholder="Titre"
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
                className="w-full border rounded p-2 mb-2"
              />
              <textarea
                value={contenu}
                onChange={(e) => setContenu(e.target.value)}
                className="w-full border rounded p-2 mb-2"
                rows={3}
                placeholder="Contenu de la notification"
              />
              <button
                onClick={creerAnnonce}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Envoyer
              </button>
            </>
          )}
          {message && (
            <p
              className={`mt-2 text-sm ${
                message.startsWith("❌") ? "text-red-600" : "text-green-600"
              }`}
            >
              {message}
            </p>
          )}
        </div>
      )}

      <div className="space-y-4">
        {notifications.map((notif) => (
          <div
            key={notif.id}
            className="p-4 bg-blue-50 border border-blue-200 rounded shadow-sm relative"
          >
            <p className="font-semibold">{notif.titre}</p>
            <p>{notif.contenu}</p>
            <p className="text-sm text-gray-500 text-right">
              {new Date(notif.date_publication).toLocaleString("fr-FR")}
            </p>
            {user.role === "admin" && !editingId && (
              <>
                <button
                  onClick={() => commencerEdition(notif)}
                  className="mr-2 bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                >
                  Modifier
                </button>
                <button
                  onClick={() => supprimerAnnonce(notif.id)}
                  className="text-red-600 hover:text-red-800"
                >
                  ❌
                </button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

