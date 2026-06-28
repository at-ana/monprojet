import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import API from "../api";
import {
  Button,
  Card,
  Badge,
  Table,
  Modal,
  TableSkeleton,
  ErrorState,
  EmptyState,
  showToast,
} from "../components/ui";
import { CalendarIcon, FilterIcon, PlusIcon, TrashIcon } from "lucide-react";

// Schéma de validation
const congeSchema = yup.object({
  date_debut: yup
    .string()
    .matches(/^\d{4}-\d{2}-\d{2}$/, "Date invalide")
    .required("La date de début est requise"),
  date_fin: yup
    .string()
    .matches(/^\d{4}-\d{2}-\d{2}$/, "Date invalide")
    .required("La date de fin est requise")
    .test(
      "apres-debut",
      "La date de fin doit être après la date de début",
      (value, ctx) => !value || !ctx.parent.date_debut || value >= ctx.parent.date_debut
    ),
  motif: yup.string().required("Le motif est requis").min(3, "Minimum 3 caractères"),
});

export default function Conges({ user }) {
  const [conges, setConges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [filtreDebut, setFiltreDebut] = useState("");
  const [filtreFin, setFiltreFin] = useState("");
  const [solde, setSolde] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(congeSchema),
  });

  const loadConges = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await API.get("conges/");
      let data = res.data;
      if (filtreDebut) data = data.filter((c) => c.date_debut >= filtreDebut);
      if (filtreFin) data = data.filter((c) => c.date_fin <= filtreFin);
      setConges(data);
    } catch (err) {
      console.error("Erreur chargement congés", err);
      setError("Impossible de charger les congés");
      showToast.error("Erreur lors du chargement");
    } finally {
      setLoading(false);
    }
  };

  const loadSolde = async () => {
    try {
      const res = await API.get("mon-espace/");
      setSolde(res.data.solde_conges);
    } catch (err) {
      console.error("Erreur chargement solde", err);
    }
  };

  const envoyerDemande = async (data) => {
    try {
      setActionLoading(true);
      await API.post("conges/", {
        date_debut: data.date_debut,
        date_fin: data.date_fin,
        motif: data.motif,
        employe: user.employe_id || user.id,
        type_conge: "annuel",
        statut: "en_attente",
      });
      reset();
      setShowModal(false);
      showToast.success("Demande de congé envoyée");
      loadConges();
      loadSolde();
    } catch (err) {
      showToast.error(
        err.response?.data?.detail || "Erreur lors de la demande de congé"
      );
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const supprimerConge = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cette demande ?")) return;
    try {
      await API.delete(`conges/${id}/`);
      showToast.success("Demande supprimée");
      loadConges();
    } catch (err) {
      showToast.error("Erreur lors de la suppression");
      console.error(err);
    }
  };

  useEffect(() => {
    loadConges();
    if (user.role === "employe") {
      loadSolde();
    }
  }, [filtreDebut, filtreFin]);

  const getStatutBadge = (statut) => {
    const config = {
      valide: { variant: "success", label: "Validé" },
      refuse: { variant: "error", label: "Refusé" },
      en_attente: { variant: "warning", label: "En attente" },
    };
    const { variant, label } = config[statut] || {
      variant: "default",
      label: statut,
    };
    return <Badge variant={variant}>{label}</Badge>;
  };

  const columns = [
    { key: "date_debut", label: "Début" },
    { key: "date_fin", label: "Fin" },
    { key: "motif", label: "Motif" },
    {
      key: "statut",
      label: "Statut",
      render: (c) => getStatutBadge(c.statut),
    },
    {
      key: "actions",
      label: "Actions",
      render: (c) =>
        c.statut === "en_attente" && (
          <Button
            size="sm"
            variant="error"
            onClick={() => supprimerConge(c.id)}
            icon={<TrashIcon size={16} />}
          >
            Supprimer
          </Button>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900">Mes congés</h1>
          <p className="text-secondary-600 mt-1">
            Gérez vos demandes de congés
            {solde !== null && (
              <span className="ml-2 font-semibold text-primary-600">
                • Solde: {solde} jours
              </span>
            )}
          </p>
        </div>
        {user.role === "employe" && (
          <Button
            variant="primary"
            onClick={() => setShowModal(true)}
            icon={<PlusIcon size={18} />}
          >
            Demander un congé
          </Button>
        )}
      </div>

      {/* Filtres */}
      <Card className="bg-neutral-50">
        <div className="flex gap-4 items-end flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-secondary-700 mb-1">
              Date début
            </label>
            <input
              type="date"
              value={filtreDebut}
              onChange={(e) => setFiltreDebut(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-secondary-700 mb-1">
              Date fin
            </label>
            <input
              type="date"
              value={filtreFin}
              onChange={(e) => setFiltreFin(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              setFiltreDebut("");
              setFiltreFin("");
            }}
            icon={<FilterIcon size={16} />}
          >
            Réinitialiser
          </Button>
        </div>
      </Card>

      {/* Tableau */}
      <Card>
        {loading ? (
          <TableSkeleton columns={columns.length} rows={5} />
        ) : error ? (
          <ErrorState
            title="Erreur de chargement"
            message={error}
            onRetry={loadConges}
          />
        ) : conges.length === 0 ? (
          <EmptyState
            icon={<CalendarIcon size={48} />}
            title="Aucun congé"
            message="Vous n'avez pas encore de demande de congé"
          />
        ) : (
          <Table columns={columns} data={conges} />
        )}
      </Card>

      {/* Modal Demander Congé */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          reset();
        }}
        title="Demander un congé"
        icon={<CalendarIcon size={24} />}
      >
        <form onSubmit={handleSubmit(envoyerDemande)} className="space-y-4">
          {solde !== null && (
            <div className="bg-primary-50 border border-primary-200 rounded-lg p-3">
              <p className="text-sm text-primary-700">
                <span className="font-semibold">Solde disponible:</span>{" "}
                {solde} jours
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">
                Date début <span className="text-error-500">*</span>
              </label>
              <input
                type="date"
                {...register("date_debut")}
                className={`w-full px-3 py-2 border rounded-lg transition-all focus:outline-none focus:ring-2 ${
                  errors.date_debut
                    ? "border-error-500 focus:ring-error-500"
                    : "border-neutral-300 focus:ring-primary-500"
                }`}
              />
              {errors.date_debut && (
                <p className="mt-1 text-sm text-error-600">
                  {errors.date_debut.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">
                Date fin <span className="text-error-500">*</span>
              </label>
              <input
                type="date"
                {...register("date_fin")}
                className={`w-full px-3 py-2 border rounded-lg transition-all focus:outline-none focus:ring-2 ${
                  errors.date_fin
                    ? "border-error-500 focus:ring-error-500"
                    : "border-neutral-300 focus:ring-primary-500"
                }`}
              />
              {errors.date_fin && (
                <p className="mt-1 text-sm text-error-600">
                  {errors.date_fin.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-1">
              Motif <span className="text-error-500">*</span>
            </label>
            <textarea
              rows={3}
              {...register("motif")}
              placeholder="Raison de votre demande de congé..."
              className={`w-full px-3 py-2 border rounded-lg transition-all focus:outline-none focus:ring-2 ${
                errors.motif
                  ? "border-error-500 focus:ring-error-500"
                  : "border-neutral-300 focus:ring-primary-500"
              }`}
            />
            {errors.motif && (
              <p className="mt-1 text-sm text-error-600">{errors.motif.message}</p>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowModal(false);
                reset();
              }}
              disabled={actionLoading}
              className="flex-1"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={actionLoading}
              loading={actionLoading}
              className="flex-1"
            >
              Soumettre
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

