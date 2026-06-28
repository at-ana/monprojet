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
  showToast 
} from "../components/ui";
import { CalendarIcon, FileTextIcon, CheckCircleIcon, XCircleIcon } from "lucide-react";

// Schéma de validation
const absenceSchema = yup.object({
  date: yup
    .string()
    .matches(/^\d{4}-\d{2}-\d{2}$/, "Date invalide")
    .required("La date est requise"),
  motif: yup.string().required("Le motif est requis").min(3, "Minimum 3 caractères"),
});

export default function Absences({ user }) {
  const [absences, setAbsences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: yupResolver(absenceSchema),
  });

  const chargerAbsences = async () => {
    try {
      setLoading(true);
      setError(null);
      const url = user.role === "admin" ? "absences/" : "mes-absences/";
      const res = await API.get(url);
      setAbsences(res.data);
    } catch (err) {
      console.error(err);
      setError("Impossible de charger les absences");
      showToast.error("Erreur lors du chargement des absences");
    } finally {
      setLoading(false);
    }
  };

  const ajouterAbsence = async (data) => {
    try {
      setActionLoading(true);
      await API.post("absences/", {
        date: data.date,
        motif: data.motif,
      });
      reset();
      setShowModal(false);
      showToast.success("Absence déclarée avec succès");
      chargerAbsences();
    } catch (err) {
      showToast.error(err.response?.data?.detail || "Erreur lors de l'ajout de l'absence");
    } finally {
      setActionLoading(false);
    }
  };

  const validerAbsence = async (id, statut) => {
    try {
      setActionLoading(true);
      await API.patch(`absences/${id}/justifier/`, { statut });
      showToast.success(
        statut === "justifie" ? "Absence justifiée" : "Absence refusée"
      );
      chargerAbsences();
    } catch (err) {
      showToast.error("Erreur lors de la validation");
      console.error("Erreur validation:", err);
    } finally {
      setActionLoading(false);
    }
  };

  useEffect(() => {
    chargerAbsences();
  }, []);

  const getStatutBadge = (statut) => {
    const config = {
      justifie: { variant: "success", label: "Justifié" },
      non_justifie: { variant: "error", label: "Non justifié" },
      en_attente: { variant: "warning", label: "En attente" },
    };
    const { variant, label } = config[statut] || { variant: "default", label: statut };
    return <Badge variant={variant}>{label}</Badge>;
  };

  const columns = [
    ...(user.role === "admin" ? [{ 
      key: "employe", 
      label: "Employé",
      render: (a) => `${a.employe_nom} ${a.employe_prenom}` 
    }] : []),
    { key: "date", label: "Date" },
    { key: "motif", label: "Motif" },
    { 
      key: "statut", 
      label: "Statut",
      render: (a) => getStatutBadge(a.statut)
    },
    ...(user.role === "admin" ? [{
      key: "actions",
      label: "Actions",
      render: (a) => a.statut === "en_attente" && (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="success"
            onClick={() => validerAbsence(a.id, "justifie")}
            disabled={actionLoading}
            icon={<CheckCircleIcon size={16} />}
          >
            Justifier
          </Button>
          <Button
            size="sm"
            variant="error"
            onClick={() => validerAbsence(a.id, "non_justifie")}
            disabled={actionLoading}
            icon={<XCircleIcon size={16} />}
          >
            Refuser
          </Button>
        </div>
      )
    }] : []),
  ];

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900">Absences</h1>
          <p className="text-secondary-600 mt-1">
            {user.role === "admin" 
              ? "Gérez les absences de tous les employés" 
              : "Consultez et déclarez vos absences"}
          </p>
        </div>
        {user.role === "employe" && (
          <Button
            variant="primary"
            onClick={() => setShowModal(true)}
            icon={<CalendarIcon size={18} />}
          >
            Déclarer une absence
          </Button>
        )}
      </div>

      {/* Tableau */}
      <Card>
        {loading ? (
          <TableSkeleton columns={columns.length} rows={5} />
        ) : error ? (
          <ErrorState
            title="Erreur de chargement"
            message={error}
            onRetry={chargerAbsences}
          />
        ) : absences.length === 0 ? (
          <EmptyState
            icon={<CalendarIcon size={48} />}
            title="Aucune absence"
            message={
              user.role === "admin"
                ? "Aucune absence n'a été enregistrée"
                : "Vous n'avez déclaré aucune absence"
            }
          />
        ) : (
          <Table columns={columns} data={absences} />
        )}
      </Card>

      {/* Modal Ajouter Absence */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          reset();
        }}
        title="Déclarer une absence"
        icon={<FileTextIcon size={24} />}
      >
        <form onSubmit={handleSubmit(ajouterAbsence)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-1">
              Date <span className="text-error-500">*</span>
            </label>
            <input
              type="date"
              {...register("date")}
              className={`w-full px-3 py-2 border rounded-lg transition-all focus:outline-none focus:ring-2 ${
                errors.date
                  ? "border-error-500 focus:ring-error-500"
                  : "border-neutral-300 focus:ring-primary-500"
              }`}
            />
            {errors.date && (
              <p className="mt-1 text-sm text-error-600">{errors.date.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-1">
              Motif <span className="text-error-500">*</span>
            </label>
            <textarea
              rows={3}
              {...register("motif")}
              placeholder="Raison de l'absence..."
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
              Déclarer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

