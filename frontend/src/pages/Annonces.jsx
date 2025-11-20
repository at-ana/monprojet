import React, { useEffect, useState } from "react";
import API from "../api";

export default function Annonces() {
  const [annonces, setAnnonces] = useState([]);

  useEffect(() => {
    async function fetchAnnonces() {
      try {
        const res = await API.get("annonces/");
        setAnnonces(res.data);
      } catch (error) {
        console.error(error);
      }
    }
    fetchAnnonces();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Annonces</h1>
      <ul className="list-disc pl-6">
        {annonces.length === 0 && <li>Aucune annonce.</li>}
        {annonces.map((annonce) => (
          <li key={annonce.id} className="mb-2">
            {annonce.titre} - <span className="text-gray-500">{new Date(annonce.date).toLocaleDateString()}</span>
            <p>{annonce.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

