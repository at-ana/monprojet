import React, { useEffect, useState } from "react";
import API from "../api";
import {
  Button,
  Card,
  Table,
  TableSkeleton,
  ErrorState,
  EmptyState,
  showToast,
} from "../components/ui";
import { FileTextIcon, DownloadIcon } from "lucide-react";

export default function FichesPaie({ user }) {
  const [fiches, setFiches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFiches = async () => {
      setLoading(true);
      setError(null);
      try {
        console.log("📥 Fetching fiches de paie from:", API.defaults.baseURL + "fiches_paie_liste/");
        const res = await API.get("fiches_paie_liste/");
        console.log("✅ Fiches received:", res.data);
        console.log("📊 Number of fiches:", res.data.length);
        setFiches(res.data);
      } catch (err) {
        console.error("❌ Erreur chargement fiches :", err);
        console.error("Error response:", err.response);
        setError(err.response?.data?.detail || "Erreur lors du chargement des fiches de paie");
        showToast.error("Erreur lors du chargement");
      } finally {
        setLoading(false);
      }
    };

    fetchFiches();
  }, []);

  const telechargerPDF = async (ficheId) => {
    if (!ficheId) {
      showToast.error("Fichier non disponible");
      return;
    }
    
    try {
      showToast("Génération du PDF en cours...", { icon: "⏳" });
      
      // Télécharger le PDF avec authentification
      const response = await API.get(`fiches_paie/${ficheId}/pdf/`, {
        responseType: 'blob', // Important pour recevoir un fichier binaire
      });
      
      // Créer un lien de téléchargement temporaire
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `fiche_paie_${ficheId}.pdf`;
      
      // Déclencher le téléchargement
      document.body.appendChild(link);
      link.click();
      
      // Nettoyer
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      showToast.success("PDF téléchargé avec succès");
    } catch (err) {
      console.error("❌ Erreur téléchargement PDF:", err);
      showToast.error("Erreur lors du téléchargement du PDF");
    }
  };

  const formatMois = (dateString) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
    });
  };

  const columns = [
    {
      key: "mois",
      label: "Période",
      render: (fiche) => formatMois(fiche.mois),
    },
    {
      key: "salaire_brut",
      label: "Salaire Brut",
      render: (fiche) => `${fiche.salaire_brut?.toLocaleString()} €`,
    },
    {
      key: "salaire_net",
      label: "Salaire Net",
      render: (fiche) => `${fiche.salaire_net?.toLocaleString()} €`,
    },
    {
      key: "actions",
      label: "Actions",
      render: (fiche) => (
        <Button
          size="sm"
          variant="primary"
          onClick={() => telechargerPDF(fiche.id)}
          icon={<DownloadIcon size={16} />}
        >
          Télécharger PDF
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold text-secondary-900">Mes Fiches de Paie</h1>
        <p className="text-secondary-600 mt-1">
          Téléchargez vos fiches de paie mensuelles
        </p>
      </div>

      {/* Tableau */}
      <Card>
        {loading ? (
          <TableSkeleton columns={columns.length} rows={5} />
        ) : error ? (
          <ErrorState
            title="Erreur de chargement"
            message={error}
            onRetry={() => window.location.reload()}
          />
        ) : fiches.length === 0 ? (
          <EmptyState
            icon={<FileTextIcon size={48} />}
            title="Aucune fiche disponible"
            message="Vous n'avez pas encore de fiches de paie"
          />
        ) : (
          <Table columns={columns} data={fiches} />
        )}
      </Card>
    </div>
  );
}

