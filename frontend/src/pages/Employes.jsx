import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import API from "../api";
import { UserPlus, Pencil, Trash2, ShieldAlert, Users } from "lucide-react";
import {
  Button,
  Input,
  Card,
  Modal,
  showToast,
  TableSkeleton,
  ErrorState,
  EmptyState,
  PageHeader,
} from "../components/ui";

// Schéma de validation
const employeSchema = yup.object({
  nom: yup.string().required("Le nom est requis"),
  prenom: yup.string().required("Le prénom est requis"),
  email: yup.string().email("Email invalide").required("L'email est requis"),
  telephone: yup.string().matches(/^[0-9]{10}$/, "Le téléphone doit contenir 10 chiffres").nullable(),
  date_naissance: yup
    .string()
    .matches(/^\d{4}-\d{2}-\d{2}$/, "Date invalide")
    .nullable()
    .transform((value) => (value === "" ? null : value)),
  poste: yup.string().required("Le poste est requis"),
  salaire: yup.number().positive("Le salaire doit être positif").required("Le salaire est requis"),
  date_embauche: yup
    .string()
    .matches(/^\d{4}-\d{2}-\d{2}$/, "La date d'embauche est requise")
    .required("La date d'embauche est requise"),
}).required();

export default function Employes({ user }) {
  const [employes, setEmployes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ show: false, employeId: null, employeName: "" });
  const [error, setError] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(employeSchema),
  });

  const loadEmployes = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await API.get("employes/");
      setEmployes(res.data);
    } catch (err) {
      console.error("Erreur chargement employés:", err);
      setError("Impossible de charger les employés");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadEmployes();
  }, []);

  const openAddModal = () => {
    reset({
      nom: "",
      prenom: "",
      email: "",
      telephone: "",
      date_naissance: "",
      poste: "",
      salaire: "",
      date_embauche: "",
    });
    setEditMode(false);
    setShowModal(true);
  };

  const openEditModal = (emp) => {
    reset({
      id: emp.id,
      nom: emp.nom,
      prenom: emp.prenom,
      email: emp.email,
      telephone: emp.telephone || "",
      date_naissance: emp.date_naissance || "",
      poste: emp.poste,
      salaire: emp.salaire,
      date_embauche: emp.date_embauche,
    });
    setEditMode(true);
    setShowModal(true);
  };

  const openDeleteModal = (emp) => {
    setDeleteModal({
      show: true,
      employeId: emp.id,
      employeName: `${emp.prenom} ${emp.nom}`,
    });
  };

  const handleDelete = async () => {
    try {
      await API.delete(`employes/${deleteModal.employeId}/`);
      showToast.success("Employé supprimé avec succès");
      setDeleteModal({ show: false, employeId: null, employeName: "" });
      loadEmployes();
    } catch (err) {
      console.error("Erreur suppression:", err);
      showToast.error("Erreur lors de la suppression de l'employé");
    }
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      if (editMode && data.id) {
        await API.put(`employes/${data.id}/`, data);
        showToast.success("Employé modifié avec succès");
      } else {
        await API.post("employes/", data);
        showToast.success("Employé ajouté avec succès");
      }
      setShowModal(false);
      loadEmployes();
    } catch (err) {
      console.error("Erreur enregistrement:", err);
      if (err.response?.data?.email) {
        showToast.error("Cet email est déjà utilisé");
      } else {
        showToast.error("Erreur lors de l'enregistrement");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (user.role !== "admin" && user.role !== "rh") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Card className="max-w-md">
          <div className="py-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-error-50 text-error-600 ring-1 ring-inset ring-error-100">
              <ShieldAlert className="h-8 w-8" />
            </div>
            <h3 className="mb-2 text-lg font-bold text-secondary-900">Accès refusé</h3>
            <p className="text-sm text-secondary-500">
              Vous n'avez pas les permissions nécessaires pour accéder à cette page.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  const columns = [
    { header: "Nom", accessor: "nom", width: "15%" },
    { header: "Prénom", accessor: "prenom", width: "15%" },
    { header: "Email", accessor: "email", width: "20%" },
    { header: "Téléphone", accessor: "telephone", width: "12%" },
    { header: "Poste", accessor: "poste", width: "15%" },
    { 
      header: "Salaire", 
      accessor: "salaire", 
      width: "10%",
      render: (row) => `${parseFloat(row.salaire).toLocaleString('fr-FR')} €`
    },
    { 
      header: "Date embauche", 
      accessor: "date_embauche", 
      width: "13%",
      render: (row) => new Date(row.date_embauche).toLocaleDateString('fr-FR')
    },
    {
      header: "Actions",
      width: "10%",
      render: (row) => (
        <div className="flex items-center gap-1">
          <button
            onClick={() => openEditModal(row)}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-primary-600 transition-colors hover:bg-primary-50"
            title="Modifier"
          >
            <Pencil className="h-4 w-4" />
            Modifier
          </button>
          <button
            onClick={() => openDeleteModal(row)}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-error-600 transition-colors hover:bg-error-50"
            title="Supprimer"
          >
            <Trash2 className="h-4 w-4" />
            Supprimer
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        icon={<Users className="h-6 w-6" />}
        title="Gestion des employés"
        subtitle="Gérez les informations des employés de l'entreprise"
        actions={
          <Button variant="primary" onClick={openAddModal} icon={<UserPlus className="h-4 w-4" />}>
            Ajouter un employé
          </Button>
        }
      />

      {/* Table */}
      <Card padding={false} className="overflow-hidden">
        {isLoading ? (
          <TableSkeleton rows={5} columns={8} />
        ) : error ? (
          <ErrorState message={error} onRetry={loadEmployes} />
        ) : employes.length === 0 ? (
          <EmptyState 
            title="Aucun employé"
            message="Commencez par ajouter votre premier employé"
            action={<Button variant="primary" onClick={openAddModal}>Ajouter un employé</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-secondary-200 bg-secondary-50/70">
                  {columns.map((col, idx) => (
                    <th
                      key={idx}
                      className="whitespace-nowrap px-6 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-secondary-500"
                    >
                      {col.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-100">
                {employes.map((emp) => (
                  <tr key={emp.id} className="transition-colors hover:bg-primary-50/50">
                    {columns.map((col, colIdx) => (
                      <td key={colIdx} className="whitespace-nowrap px-6 py-4 text-sm text-secondary-700">
                        {col.render ? col.render(emp) : emp[col.accessor]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal Formulaire */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editMode ? "Modifier un employé" : "Ajouter un employé"}
        size="xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Nom"
              placeholder="Dupont"
              error={errors.nom?.message}
              disabled={isSubmitting}
              {...register("nom")}
            />
            <Input
              label="Prénom"
              placeholder="Jean"
              error={errors.prenom?.message}
              disabled={isSubmitting}
              {...register("prenom")}
            />
          </div>

          <Input
            label="Email"
            type="email"
            placeholder="jean.dupont@entreprise.com"
            error={errors.email?.message}
            disabled={isSubmitting}
            {...register("email")}
          />

          <Input
            label="Téléphone"
            type="tel"
            placeholder="0612345678"
            error={errors.telephone?.message}
            helperText="Format: 10 chiffres"
            disabled={isSubmitting}
            {...register("telephone")}
          />

          <Input
            label="Date de naissance"
            type="date"
            error={errors.date_naissance?.message}
            disabled={isSubmitting}
            {...register("date_naissance")}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Poste"
              placeholder="Développeur"
              error={errors.poste?.message}
              disabled={isSubmitting}
              {...register("poste")}
            />
            <Input
              label="Salaire"
              type="number"
              placeholder="35000"
              error={errors.salaire?.message}
              disabled={isSubmitting}
              {...register("salaire")}
            />
          </div>

          <Input
            label="Date d'embauche"
            type="date"
            error={errors.date_embauche?.message}
            disabled={isSubmitting}
            {...register("date_embauche")}
          />

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowModal(false)}
              disabled={isSubmitting}
              className="flex-1"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={isSubmitting}
              disabled={isSubmitting}
              className="flex-1"
            >
              {editMode ? "Modifier" : "Ajouter"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Confirmation Suppression */}
      <Modal
        isOpen={deleteModal.show}
        onClose={() => setDeleteModal({ show: false, employeId: null, employeName: "" })}
        onConfirm={handleDelete}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer l'employé ${deleteModal.employeName} ? Cette action est irréversible.`}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
      />
    </div>
  );
}


