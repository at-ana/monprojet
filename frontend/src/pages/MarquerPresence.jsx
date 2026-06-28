import React, { useEffect, useState } from "react";
import API from "../api";
import {
  Button,
  Card,
  Badge,
  showToast,
} from "../components/ui";
import { ClockIcon, LogInIcon, LogOutIcon, CheckCircleIcon } from "lucide-react";

export default function MarquerPresence({ user }) {
  const [presenceDuJour, setPresenceDuJour] = useState(null);
  const [loading, setLoading] = useState(false);

  const getTodayDate = () => new Date().toISOString().slice(0, 10);

  useEffect(() => {
    async function fetchPresence() {
      try {
        const res = await API.get(`presences/?employe=${user.id}&date=${getTodayDate()}`);
        if (res.data.length > 0) {
          setPresenceDuJour(res.data[0]);
        } else {
          setPresenceDuJour(null);
        }
      } catch (error) {
        console.error("Erreur récupération présence :", error);
        showToast.error("Erreur lors de la récupération de la présence");
      }
    }
    fetchPresence();
  }, [user.id]);

  const handleArrivee = async () => {
    setLoading(true);
    try {
      const res = await API.post("presences/", {
        employe: user.id,
        date: getTodayDate(),
        heure_arrivee: new Date().toISOString(),
      });
      setPresenceDuJour(res.data);
      showToast.success("Arrivée enregistrée avec succès");
    } catch (error) {
      showToast.error("Erreur lors du marquage de la présence");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDepart = async () => {
    if (!presenceDuJour) return;
    setLoading(true);
    try {
      const res = await API.patch(`presences/${presenceDuJour.id}/`, {
        heure_depart: new Date().toISOString(),
      });
      setPresenceDuJour(res.data);
      showToast.success("Départ enregistré avec succès");
    } catch (error) {
      showToast.error("Erreur lors de l'enregistrement du départ");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* En-tête */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-secondary-900">Marquer Présence</h1>
        <p className="text-secondary-600 mt-1">
          Enregistrez votre arrivée et départ quotidiens
        </p>
      </div>

      {/* Carte principale */}
      <Card className="text-center">
        <div className="mb-6">
          <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white mx-auto mb-4">
            <ClockIcon size={40} />
          </div>
          <h2 className="text-xl font-semibold text-secondary-900">
            {new Date().toLocaleDateString("fr-FR", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </h2>
        </div>

        {/* Aucune présence */}
        {!presenceDuJour && (
          <div className="space-y-4">
            <p className="text-secondary-600 mb-4">
              Vous n'avez pas encore marqué votre présence aujourd'hui
            </p>
            <Button
              variant="success"
              size="lg"
              onClick={handleArrivee}
              disabled={loading}
              loading={loading}
              icon={<LogInIcon size={20} />}
              className="w-full max-w-xs mx-auto"
            >
              Marquer l'arrivée
            </Button>
          </div>
        )}

        {/* Arrivée marquée, en attente du départ */}
        {presenceDuJour && !presenceDuJour.heure_depart && (
          <div className="space-y-6">
            <div className="bg-success-50 border border-success-200 rounded-lg p-4">
              <div className="flex items-center justify-center gap-2 text-success-700">
                <CheckCircleIcon size={20} />
                <span className="font-medium">Arrivée enregistrée</span>
              </div>
              <p className="text-2xl font-bold text-success-900 mt-2">
                {formatTime(presenceDuJour.heure_arrivee)}
              </p>
            </div>
            
            <Button
              variant="error"
              size="lg"
              onClick={handleDepart}
              disabled={loading}
              loading={loading}
              icon={<LogOutIcon size={20} />}
              className="w-full max-w-xs mx-auto"
            >
              Marquer le départ
            </Button>
          </div>
        )}

        {/* Présence complète */}
        {presenceDuJour && presenceDuJour.heure_depart && (
          <div className="space-y-4">
            <div className="bg-primary-50 border border-primary-200 rounded-lg p-6">
              <div className="flex items-center justify-center gap-2 text-primary-700 mb-4">
                <CheckCircleIcon size={24} />
                <span className="font-semibold text-lg">
                  Présence complète pour aujourd'hui
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-white rounded-lg p-4">
                  <div className="flex items-center justify-center gap-2 text-success-600 mb-2">
                    <LogInIcon size={18} />
                    <span className="text-sm font-medium">Arrivée</span>
                  </div>
                  <p className="text-xl font-bold text-secondary-900">
                    {formatTime(presenceDuJour.heure_arrivee)}
                  </p>
                </div>
                
                <div className="bg-white rounded-lg p-4">
                  <div className="flex items-center justify-center gap-2 text-error-600 mb-2">
                    <LogOutIcon size={18} />
                    <span className="text-sm font-medium">Départ</span>
                  </div>
                  <p className="text-xl font-bold text-secondary-900">
                    {formatTime(presenceDuJour.heure_depart)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

