import React, { useEffect, useState } from "react";
import API from "../api";
import {
  Card,
  Badge,
  TableSkeleton,
  ErrorState,
  EmptyState,
  showToast,
} from "../components/ui";
import { MegaphoneIcon, CalendarIcon } from "lucide-react";

export default function Annonces() {
  const [annonces, setAnnonces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchAnnonces() {
      try {
        setLoading(true);
        setError(null);
        const res = await API.get("annonces/");
        setAnnonces(res.data);
      } catch (error) {
        console.error(error);
        setError("Impossible de charger les annonces");
        showToast.error("Erreur lors du chargement");
      } finally {
        setLoading(false);
      }
    }
    fetchAnnonces();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold text-secondary-900">Annonces</h1>
        <p className="text-secondary-600 mt-1">
          Consultez les dernières informations et communications
        </p>
      </div>

      {/* Contenu */}
      {loading ? (
        <Card>
          <TableSkeleton columns={1} rows={3} />
        </Card>
      ) : error ? (
        <ErrorState
          title="Erreur de chargement"
          message={error}
          onRetry={() => window.location.reload()}
        />
      ) : annonces.length === 0 ? (
        <EmptyState
          icon={<MegaphoneIcon size={48} />}
          title="Aucune annonce"
          message="Il n'y a pas encore d'annonces publiées"
        />
      ) : (
        <div className="space-y-4">
          {annonces.map((annonce) => (
            <Card key={annonce.id} className="hover:shadow-lg transition-shadow">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                    <MegaphoneIcon className="text-primary-600" size={24} />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="text-lg font-semibold text-secondary-900">
                      {annonce.titre}
                    </h3>
                    <div className="flex items-center text-sm text-secondary-500 flex-shrink-0">
                      <CalendarIcon size={16} className="mr-1" />
                      {formatDate(annonce.date)}
                    </div>
                  </div>
                  <p className="mt-2 text-secondary-700 whitespace-pre-wrap">
                    {annonce.description}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

