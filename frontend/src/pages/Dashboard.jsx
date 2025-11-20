import React, { useEffect, useState } from "react";
import API from "../api";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    API.get("dashboard/indicateurs/")
      .then((res) => setStats(res.data))
      .catch(() => setError("Erreur de chargement des données"));
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!stats) return <p>Chargement...</p>;

  const dataChart = [
    { name: "Présences", value: stats.total_presences },
    { name: "Absences", value: stats.total_absences },
    { name: "Retards", value: stats.total_retards },
  ];

  const COLORS = ["#4CAF50", "#F44336", "#FFC107"]; // vert, rouge, jaune

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Dashboard Administrateur</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold">Présences</h2>
          <p className="text-2xl">{stats.total_presences}</p>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold">Absences</h2>
          <p className="text-2xl">{stats.total_absences}</p>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold">Retards</h2>
          <p className="text-2xl">{stats.total_retards}</p>
        </div>
      </div>

      <div className="mt-6 bg-white p-4 rounded shadow">
        <h2 className="text-lg font-semibold mb-2">Salaires</h2>
        <ul>
          <li><strong>Total brut :</strong> {stats.salaire_brut_total} MAD</li>
          <li><strong>Pénalités :</strong> {stats.penalites_total} MAD</li>
          <li><strong>Total net :</strong> {stats.salaire_net_total} MAD</li>
        </ul>
      </div>

      <div className="mt-6 bg-white p-4 rounded shadow">
        <h2 className="text-lg font-semibold mb-4">Répartition globale</h2>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={dataChart}
              cx="50%"
              cy="50%"
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
              label
            >
              {dataChart.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

