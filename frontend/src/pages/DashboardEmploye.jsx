import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api";
import {
  CheckCircle2,
  CalendarX2,
  Plane,
  FileText,
  Download,
  Clock,
  UserCircle,
  ArrowRight,
} from "lucide-react";
import { Card, CardSkeleton, ErrorState, Badge, PageHeader, StatCard } from "../components/ui";

const QUICK_ACTIONS = [
  { to: "/conges", icon: Plane, title: "Demander un congé", text: "Planifier une absence", variant: "primary" },
  { to: "/presences", icon: Clock, title: "Pointage", text: "Scanner le QR code", variant: "success" },
  { to: "/profil", icon: UserCircle, title: "Mon profil", text: "Modifier mes informations", variant: "neutral" },
];

const ACTION_CHIP = {
  primary: "bg-primary-50 text-primary-600 ring-primary-100",
  success: "bg-success-50 text-success-600 ring-success-100",
  neutral: "bg-secondary-100 text-secondary-600 ring-secondary-200",
};

export default function DashboardEmploye({ user }) {
  const [donnees, setDonnees] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboard = async () => {
    if (!user?.employe_id) {
      setError("Informations utilisateur manquantes");
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const res = await API.get(`employes/${user.employe_id}/dashboard/`);
      setDonnees(res.data);
    } catch (err) {
      console.error("Erreur chargement dashboard employé:", err);
      setError("Impossible de charger vos informations");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [user]);

  const header = (
    <PageHeader
      eyebrow={`Bonjour, ${user?.prenom || ""}`}
      title="Mon tableau de bord"
      subtitle="Suivez vos présences, congés et documents personnels"
    />
  );

  if (isLoading) {
    return (
      <div>
        {header}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
        <div className="mt-6">
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        {header}
        <Card>
          <ErrorState message={error} onRetry={loadDashboard} />
        </Card>
      </div>
    );
  }

  if (!donnees) return null;

  const solde = donnees.solde_conges ?? 30;
  const usedConges = donnees.total_conges || 0;
  const soldePct = Math.min(100, Math.round((solde / 30) * 100));

  return (
    <div>
      {header}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <StatCard
          label="Mes présences"
          value={donnees.total_presences || 0}
          variant="success"
          icon={<CheckCircle2 className="h-5 w-5" />}
          hint="Ce mois-ci"
        />
        <StatCard
          label="Mes absences"
          value={donnees.total_absences || 0}
          variant="error"
          icon={<CalendarX2 className="h-5 w-5" />}
          hint="Ce mois-ci"
        />
        <StatCard
          label="Congés utilisés"
          value={usedConges}
          variant="primary"
          icon={<Plane className="h-5 w-5" />}
          hint="Jours sur l'année"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Leave balance */}
        <Card title="Solde de congés" subtitle="Droits disponibles">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-4xl font-extrabold tracking-tight text-secondary-900 tabular-nums">
                {solde}
                <span className="ml-1 text-base font-semibold text-secondary-400">/ 30 jours</span>
              </p>
              <p className="mt-1 text-sm text-secondary-500">
                Vous avez utilisé {usedConges} jour(s) cette année.
              </p>
            </div>
            <Badge variant="primary" dot>
              Disponible
            </Badge>
          </div>
          <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-secondary-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary-500 to-primary-600 transition-all duration-500"
              style={{ width: `${soldePct}%` }}
            />
          </div>
        </Card>

        {/* Last payslip */}
        <Card title="Dernière fiche de paie" subtitle="Document le plus récent">
          {donnees.dernier_fiche_paie ? (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600 ring-1 ring-inset ring-primary-100">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-secondary-900">{donnees.dernier_fiche_paie}</p>
                  <Badge variant="success" size="sm" dot>
                    Disponible
                  </Badge>
                </div>
              </div>
              <Link
                to="/fiche-paie"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-700 hover:shadow-ring-primary"
              >
                <Download className="h-4 w-4" />
                Voir mes fiches
              </Link>
            </div>
          ) : (
            <div className="flex flex-col items-center py-6 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary-100 text-secondary-400">
                <FileText className="h-6 w-6" />
              </div>
              <p className="text-sm text-secondary-500">Aucune fiche de paie disponible</p>
            </div>
          )}
        </Card>
      </div>

      {/* Quick actions */}
      <Card title="Actions rapides" className="mt-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {QUICK_ACTIONS.map(({ to, icon: Icon, title, text, variant }) => (
            <Link
              key={to}
              to={to}
              className="group flex items-center gap-3 rounded-2xl border border-secondary-200 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-md"
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${ACTION_CHIP[variant]}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-secondary-900">{title}</p>
                <p className="truncate text-xs text-secondary-500">{text}</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-secondary-300 transition-all group-hover:translate-x-0.5 group-hover:text-primary-500" />
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
