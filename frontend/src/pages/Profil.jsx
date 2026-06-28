import React, { useEffect, useState } from "react";
import API from "../api";
import {
  Card,
  CardSkeleton,
  ErrorState,
  showToast,
} from "../components/ui";
import { UserIcon, MailIcon, PhoneIcon, BriefcaseIcon, CalendarIcon, CreditCardIcon } from "lucide-react";

export default function Profil({ user }) {
  const [profil, setProfil] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadProfil = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await API.get("mon-espace/");
      setProfil(res.data);
    } catch (err) {
      console.error(err);
      setError("Impossible de charger le profil");
      showToast.error("Erreur lors du chargement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === "employe") {
      loadProfil();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900">Mon Profil</h1>
          <p className="text-secondary-600 mt-1">Vos informations personnelles</p>
        </div>
        <CardSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Erreur de chargement"
        message={error}
        onRetry={loadProfil}
      />
    );
  }

  if (!profil) return null;

  const infoItems = [
    { icon: <UserIcon size={20} />, label: "Nom", value: profil.nom },
    { icon: <UserIcon size={20} />, label: "Prénom", value: profil.prenom },
    { icon: <BriefcaseIcon size={20} />, label: "Poste", value: profil.poste },
    { icon: <MailIcon size={20} />, label: "Email", value: user.email },
    { icon: <PhoneIcon size={20} />, label: "Téléphone", value: profil.telephone },
    { icon: <CalendarIcon size={20} />, label: "Date d'embauche", value: profil.date_embauche },
    { icon: <CreditCardIcon size={20} />, label: "Salaire", value: `${profil.salaire} DH` },
  ];

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold text-secondary-900">Mon Profil</h1>
        <p className="text-secondary-600 mt-1">Vos informations personnelles</p>
      </div>

      {/* Carte de profil */}
      <Card>
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-neutral-200">
          <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white text-3xl font-bold">
            {profil.prenom?.[0]}{profil.nom?.[0]}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-secondary-900">
              {profil.prenom} {profil.nom}
            </h2>
            <p className="text-secondary-600">{profil.poste}</p>
          </div>
        </div>

        {/* Informations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {infoItems.map((item, index) => (
            <div key={index} className="flex items-start gap-3">
              <div className="flex-shrink-0 w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600">
                {item.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-secondary-600 mb-1">{item.label}</p>
                <p className="text-base font-medium text-secondary-900 break-words">
                  {item.value || "-"}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

