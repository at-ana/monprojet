import React, { useEffect, useState } from "react";
import API from "../api";

export default function MarquerPresence({ user }) {
  const [presenceDuJour, setPresenceDuJour] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Formater date YYYY-MM-DD pour comparaison
  const getTodayDate = () => new Date().toISOString().slice(0, 10);

  useEffect(() => {
    // Vérifier si l'employé a déjà une présence pour aujourd'hui
    async function fetchPresence() {
      try {
        const res = await API.get(`presences/?employe=${user.id}&date=${getTodayDate()}`);
        if (res.data.length > 0) {
          setPresenceDuJour(res.data[0]); // présence déjà marquée aujourd'hui
        } else {
          setPresenceDuJour(null);
        }
      } catch (error) {
        console.error("Erreur récupération présence :", error);
      }
    }
    fetchPresence();
  }, [user.id]);

  const handleArrivee = async () => {
    setLoading(true);
    setMessage("");
    try {
      const res = await API.post("presences/", {
        employe: user.id,
        date: getTodayDate(),
        heure_arrivee: new Date().toISOString(),
      });
      setPresenceDuJour(res.data);
      setMessage("Présence arrivée marquée avec succès.");
    } catch (error) {
      setMessage("Erreur lors du marquage de la présence.");
      console.error(error);
    }
    setLoading(false);
  };

  const handleDepart = async () => {
    if (!presenceDuJour) return;
    setLoading(true);
    setMessage("");
    try {
      const res = await API.patch(`presences/${presenceDuJour.id}/`, {
        heure_depart: new Date().toISOString(),
      });
      setPresenceDuJour(res.data);
      setMessage("Heure de départ enregistrée avec succès.");
    } catch (error) {
      setMessage("Erreur lors de l'enregistrement du départ.");
      console.error(error);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded shadow">
      <h2 className="text-xl font-bold mb-4">Marquer Présence</h2>

      {!presenceDuJour && (
        <button
          onClick={handleArrivee}
          disabled={loading}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
        >
          {loading ? "Enregistrement..." : "Marquer arrivée"}
        </button>
      )}

      {presenceDuJour && !presenceDuJour.heure_depart && (
        <>
          <p className="mb-4">
            Arrivée enregistrée à : {new Date(presenceDuJour.heure_arrivee).toLocaleTimeString()}
          </p>
          <button
            onClick={handleDepart}
            disabled={loading}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
          >
            {loading ? "Enregistrement..." : "Marquer départ"}
          </button>
        </>
      )}

      {presenceDuJour && presenceDuJour.heure_depart && (
        <p>
          Présence complète pour aujourd'hui :<br />
          Arrivée à {new Date(presenceDuJour.heure_arrivee).toLocaleTimeString()}<br />
          Départ à {new Date(presenceDuJour.heure_depart).toLocaleTimeString()}
        </p>
      )}

      {message && <p className="mt-4 text-center text-blue-600">{message}</p>}
    </div>
  );
}

