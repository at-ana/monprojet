import React, { useEffect, useState } from "react";
import API from "../api";
import {
  Button,
  Card,
  Badge,
  Table,
  TableSkeleton,
  ErrorState,
  EmptyState,
  showToast,
} from "../components/ui";
import { ClockIcon, LogInIcon, LogOutIcon } from "lucide-react";

export default function Presences({ user }) {
  const [presences, setPresences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadPresences = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await API.get("presences/");
      setPresences(res.data);
    } catch (err) {
      console.error(err);
      setError("Impossible de charger les présences");
      showToast.error("Erreur lors du chargement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPresences();
  }, []);

  const markPresence = async () => {
    setActionLoading(true);
    try {
      await API.post("presences/", {});
      showToast.success("Présence enregistrée avec succès");
      loadPresences();
    } catch (err) {
      showToast.error(
        err.response?.data?.detail || "Erreur lors de l'enregistrement"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    { key: "employe_nom", label: "Employé" },
    { key: "date", label: "Date" },
    {
      key: "heure_arrivee",
      label: "Arrivée",
      render: (p) => p.heure_arrivee || <span className="text-neutral-400">-</span>,
    },
    {
      key: "heure_depart",
      label: "Départ",
      render: (p) => p.heure_depart || <span className="text-neutral-400">-</span>,
    },
    {
      key: "duree_travail",
      label: "Durée",
      render: (p) => p.duree_travail || <span className="text-neutral-400">-</span>,
    },
    {
      key: "est_retard",
      label: "Retard",
      render: (p) =>
        p.est_retard ? (
          <Badge variant="error">Oui</Badge>
        ) : (
          <Badge variant="success">Non</Badge>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900">Présences</h1>
          <p className="text-secondary-600 mt-1">
            {user.role === "admin"
              ? "Suivez les présences de tous les employés"
              : "Enregistrez votre présence quotidienne"}
          </p>
        </div>
        {user.role === "employe" && (
          <Button
            variant="primary"
            onClick={markPresence}
            disabled={actionLoading}
            loading={actionLoading}
            icon={<ClockIcon size={18} />}
          >
            Marquer ma présence
          </Button>
        )}
      </div>

      {/* Tableau */}
      <Card>
        {loading ? (
          <TableSkeleton columns={columns.length} rows={8} />
        ) : error ? (
          <ErrorState
            title="Erreur de chargement"
            message={error}
            onRetry={loadPresences}
          />
        ) : presences.length === 0 ? (
          <EmptyState
            icon={<ClockIcon size={48} />}
            title="Aucune présence"
            message="Aucune présence n'a été enregistrée"
          />
        ) : (
          <Table columns={columns} data={presences} />
        )}
      </Card>
    </div>
  );
}

