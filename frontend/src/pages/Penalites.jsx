import React, { useEffect, useState } from "react";
import API from "../api";
import { AlertTriangle, Search } from "lucide-react";
import {
  Card,
  Badge,
  Button,
  PageHeader,
  TableSkeleton,
  EmptyState,
  ErrorState,
} from "../components/ui";

export default function Penalites({ user }) {
  const [penalites, setPenalites] = useState([]);
  const [mois, setMois] = useState(new Date().getMonth() + 1);
  const [annee, setAnnee] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);
  const [erreur, setErreur] = useState("");

  const chargerPenalites = async () => {
    setLoading(true);
    setErreur("");
    try {
      const res = await API.get(`dashboard/statistiques/?mois=${mois}&annee=${annee}`);
      setPenalites(res.data);
    } catch (err) {
      setErreur("Erreur lors du chargement des pénalités.");
    }
    setLoading(false);
  };

  useEffect(() => {
    chargerPenalites();
  }, [mois, annee]); // eslint-disable-line react-hooks/exhaustive-deps

  const retardBadge = (n) =>
    n >= 5 ? "error" : n >= 2 ? "warning" : "success";

  return (
    <div>
      <PageHeader
        icon={<AlertTriangle className="h-6 w-6" />}
        title="Retards & pénalités"
        subtitle="Suivi des retards par employé sur la période sélectionnée"
      />

      <Card className="mb-6">
        <div className="flex flex-wrap items-end gap-4">
          <div className="min-w-[180px] flex-1">
            <label className="mb-1.5 block text-sm font-medium text-secondary-700">Mois</label>
            <select value={mois} onChange={(e) => setMois(parseInt(e.target.value))}>
              {[...Array(12)].map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {new Date(0, i).toLocaleString("fr-FR", { month: "long" })}
                </option>
              ))}
            </select>
          </div>
          <div className="w-32">
            <label className="mb-1.5 block text-sm font-medium text-secondary-700">Année</label>
            <input
              type="number"
              value={annee}
              onChange={(e) => setAnnee(parseInt(e.target.value))}
              min="2000"
            />
          </div>
          <Button
            variant="primary"
            onClick={chargerPenalites}
            icon={<Search className="h-4 w-4" />}
          >
            Rechercher
          </Button>
        </div>
      </Card>

      <Card padding={false} className="overflow-hidden">
        {loading ? (
          <TableSkeleton rows={5} columns={3} />
        ) : erreur ? (
          <ErrorState message={erreur} onRetry={chargerPenalites} />
        ) : penalites.length === 0 ? (
          <EmptyState
            title="Aucune pénalité"
            message="Aucun retard enregistré pour cette période."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-secondary-200 bg-secondary-50/70">
                  {["Nom", "Prénom", "Nombre de retards"].map((h) => (
                    <th
                      key={h}
                      className="whitespace-nowrap px-6 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-secondary-500"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-100">
                {penalites.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-primary-50/50">
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-secondary-900">
                      {p.nom}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-secondary-700">{p.prenom}</td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <Badge variant={retardBadge(p.nb_retards)} dot>
                        {p.nb_retards} retard{p.nb_retards > 1 ? "s" : ""}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
