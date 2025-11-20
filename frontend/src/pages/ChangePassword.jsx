import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";

export default function ChangePassword({ user }) {
  const navigate = useNavigate();
  const [ancienMdp, setAncienMdp] = useState("");
  const [nouveauMdp, setNouveauMdp] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");

  const handleChangePassword = async (e) => {
    e.preventDefault();

    try {
      const response = await API.post(
        "change-password/",
        {
          ancien_mdp: ancienMdp,
          nouveau_mdp: nouveauMdp,
          confirmation: confirmation,
        }
      );

      setMessage(response.data.message);
      setErreur("");
      setAncienMdp("");
      setNouveauMdp("");
      setConfirmation("");

      // Redirection après succès
      setTimeout(() => navigate("/profil"), 2000);
    } catch (error) {
      setErreur(
        error.response?.data?.error || "Une erreur est survenue."
      );
      setMessage("");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-2xl shadow-md">
      <h2 className="text-2xl font-bold mb-4">Changer le mot de passe</h2>

      {message && <p className="text-green-600">{message}</p>}
      {erreur && <p className="text-red-600">{erreur}</p>}

      <form onSubmit={handleChangePassword} className="space-y-4">
        <div>
          <label className="block mb-1">Ancien mot de passe</label>
          <input
            type="password"
            value={ancienMdp}
            onChange={(e) => setAncienMdp(e.target.value)}
            className="w-full border rounded-lg p-2"
            required
          />
        </div>
        <div>
          <label className="block mb-1">Nouveau mot de passe</label>
          <input
            type="password"
            value={nouveauMdp}
            onChange={(e) => setNouveauMdp(e.target.value)}
            className="w-full border rounded-lg p-2"
            required
          />
        </div>
        <div>
          <label className="block mb-1">Confirmer le mot de passe</label>
          <input
            type="password"
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
            className="w-full border rounded-lg p-2"
            required
          />
        </div>
        <button
          type="submit"
          className="w-full bg-blue-600 text-white rounded-lg py-2 hover:bg-blue-700 transition"
        >
          Changer
        </button>
      </form>
    </div>
  );
}
