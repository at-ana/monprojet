import React, { useEffect, useState } from "react";
import API from "../api";
import { ClipboardCheck, Check, X } from "lucide-react";
import {
  Card,
  Badge,
  Button,
  PageHeader,
  TableSkeleton,
  EmptyState,
  showToast,
} from "../components/ui";

const STATUT_BADGE = {
  valide: { variant: "success", label: "Validé" },
  refuse: { variant: "error", label: "Refusé" },
  en_attente: { variant: "warning", label: "En attente" },
};

const FILTRES = [
  { value: "en_attente", label: "En attente" },
  { value: "valide", label: "Validés" },
  { value: "refuse", label: "Refusés" },
  { value: "", label: "Tous" },
];

export default function GestionCongesAdmin() {
  const [conges, setConges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtreStatut, setFiltreStatut] = useState("en_attente");

  const loadConges = async () => {
    setLoading(true);
    try {
      const res = await API.get(`conges/?statut=${filtreStatut}`);
      setConges(res.data);
    } catch (err) {
      console.error("Erreur lors du chargement des congés :", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadConges();
  }, [filtreStatut]); // eslint-disable-line react-hooks/exhaustive-deps

  const traiterDemande = async (id, statut) => {
    try {
      await API.post(`conges/${id}/valider/`, { statut });
      showToast.success(statut === "valide" ? "Demande validée" : "Demande refusée");
      loadConges();
    } catch (error) {
      console.error("Erreur traitement congé :", error);
      showToast.error("Erreur lors du traitement du congé.");
    }
  };

  return (
    <div>
      <PageHeader
        icon={<ClipboardCheck className="h-6 w-6" />}
        title="Demandes de congé"
        subtitle="Validez ou refusez les demandes des employés"
        actions={
          <div className="flex flex-wrap gap-1.5">
            {FILTRES.map((f) => (
              <button
                key={f.value}
                onClick={() => setFiltreStatut(f.value)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  filtreStatut === f.value
                    ? "bg-primary-600 text-white shadow-sm"
                    : "bg-white text-secondary-600 ring-1 ring-inset ring-secondary-200 hover:bg-secondary-50"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        }
      />

      <Card padding={false} className="overflow-hidden">
        {loading ? (
          <TableSkeleton rows={5} columns={6} />
        ) : conges.length === 0 ? (
          <EmptyState
            title="Aucune demande"
            message="Aucune demande de congé pour ce filtre."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-secondary-200 bg-secondary-50/70">
                  {["Employé", "Début", "Fin", "Motif", "Statut", "Actions"].map((h) => (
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
                {conges.map((c) => {
                  const badge = STATUT_BADGE[c.statut] || STATUT_BADGE.en_attente;
                  return (
                    <tr key={c.id} className="transition-colors hover:bg-primary-50/50">
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-secondary-900">
                        {c.employe_nom} {c.employe_prenom}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-secondary-700">{c.date_debut}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-secondary-700">{c.date_fin}</td>
                      <td className="px-6 py-4 text-sm text-secondary-600">{c.motif}</td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <Badge variant={badge.variant} dot>
                          {badge.label}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        {c.statut === "en_attente" && (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="success"
                              onClick={() => traiterDemande(c.id, "valide")}
                              icon={<Check className="h-4 w-4" />}
                            >
                              Valider
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => traiterDemande(c.id, "refuse")}
                              icon={<X className="h-4 w-4" />}
                            >
                              Refuser
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
