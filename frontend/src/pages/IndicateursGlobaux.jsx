import React, { useEffect, useState } from "react";
import API from "../api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

export default function IndicateursGlobaux() {
  const [indicateurs, setIndicateurs] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("dashboard/indicateurs/")
      .then((res) => {
        setIndicateurs(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Chargement...</p>;
  if (!indicateurs) return <p>Impossible de charger les indicateurs.</p>;
        
        const pieData = [
  { name: "Présences", value: indicateurs.total_presences || 0 },
  { name: "Absences", value: indicateurs.total_absences || 0 },
  { name: "Retards", value: indicateurs.total_retards || 0 },
];
 

  const COLORS = ["#4ade80", "#f87171", "#facc15"];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Indicateurs Globaux</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-4 bg-white rounded shadow">
          <h2 className="text-lg font-semibold mb-2">Répartition globale</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="p-4 bg-white rounded shadow">
          <h2 className="text-lg font-semibold mb-2">Salaires globaux</h2>
          <ul className="space-y-2">
            <li><strong>Salaire brut total :</strong> {indicateurs.salaire_brut_total} MAD</li>
            <li><strong>Pénalités totales :</strong> {indicateurs.penalites_total} MAD</li>
            <li><strong>Salaire net total :</strong> {indicateurs.salaire_net_total} MAD</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

