import React, { useEffect, useState } from "react";
import API from "../api";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import {
  CheckCircle2,
  CalendarX2,
  Clock,
  TrendingUp,
  Wallet,
  AlertTriangle,
  BadgeDollarSign,
  RotateCw,
} from "lucide-react";
import { Card, CardSkeleton, ErrorState, PageHeader, StatCard, Button } from "../components/ui";

const fmtMAD = (n) => `${parseFloat(n || 0).toLocaleString("fr-MA")} MAD`;

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadStats = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await API.get("dashboard/indicateurs/");
      setStats(res.data);
    } catch (err) {
      console.error("Erreur chargement dashboard:", err);
      setError("Impossible de charger les statistiques");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (isLoading) {
    return (
      <div>
        <PageHeader eyebrow="Vue administrateur" title="Tableau de bord" subtitle="Vue d'ensemble des indicateurs clés" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <CardSkeleton />
          </div>
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <PageHeader eyebrow="Vue administrateur" title="Tableau de bord" />
        <Card>
          <ErrorState message={error} onRetry={loadStats} />
        </Card>
      </div>
    );
  }

  if (!stats) return null;

  const presences = stats.total_presences || 0;
  const absences = stats.total_absences || 0;
  const retards = stats.total_retards || 0;
  const totalJours = presences + absences;
  const tauxPresence = totalJours > 0 ? Math.round((presences / totalJours) * 100) : 0;

  const dataChart = [
    { name: "Présences", value: presences, color: "#16a34a" },
    { name: "Absences", value: absences, color: "#dc2626" },
    { name: "Retards", value: retards, color: "#d97706" },
  ];
  const totalChart = dataChart.reduce((s, d) => s + d.value, 0);

  return (
    <div>
      <PageHeader
        eyebrow="Vue administrateur"
        title="Tableau de bord"
        subtitle="Vue d'ensemble des indicateurs RH de l'entreprise"
        actions={
          <Button variant="outline" onClick={loadStats} icon={<RotateCw className="h-4 w-4" />}>
            Actualiser
          </Button>
        }
      />

      {/* KPI row */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Présences"
          value={presences}
          variant="success"
          icon={<CheckCircle2 className="h-5 w-5" />}
          hint="Total enregistré"
        />
        <StatCard
          label="Absences"
          value={absences}
          variant="error"
          icon={<CalendarX2 className="h-5 w-5" />}
          hint="Total enregistré"
        />
        <StatCard
          label="Retards"
          value={retards}
          variant="warning"
          icon={<Clock className="h-5 w-5" />}
          hint="Total enregistré"
        />
        <StatCard
          label="Taux de présence"
          value={`${tauxPresence}%`}
          variant="primary"
          icon={<TrendingUp className="h-5 w-5" />}
          hint="Présences / jours travaillés"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Payroll */}
        <Card
          title="Information salariale"
          subtitle="Masse salariale consolidée"
          className="lg:col-span-2"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-secondary-200/80 bg-secondary-50/60 p-4">
              <div className="flex items-center gap-2 text-secondary-500">
                <Wallet className="h-4 w-4" />
                <span className="text-xs font-medium">Total brut</span>
              </div>
              <p className="mt-2 text-xl font-extrabold tracking-tight text-secondary-900 tabular-nums">
                {fmtMAD(stats.salaire_brut_total)}
              </p>
            </div>
            <div className="rounded-2xl border border-error-100 bg-error-50/60 p-4">
              <div className="flex items-center gap-2 text-error-600">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-xs font-medium">Pénalités</span>
              </div>
              <p className="mt-2 text-xl font-extrabold tracking-tight text-error-600 tabular-nums">
                −{fmtMAD(stats.penalites_total)}
              </p>
            </div>
            <div className="rounded-2xl border border-success-100 bg-success-50/60 p-4">
              <div className="flex items-center gap-2 text-success-600">
                <BadgeDollarSign className="h-4 w-4" />
                <span className="text-xs font-medium">Total net</span>
              </div>
              <p className="mt-2 text-xl font-extrabold tracking-tight text-success-600 tabular-nums">
                {fmtMAD(stats.salaire_net_total)}
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-gradient-to-r from-primary-600 to-primary-700 p-5 text-white shadow-ring-primary">
            <p className="text-xs font-medium uppercase tracking-wider text-primary-200">
              Net à payer (total)
            </p>
            <p className="mt-1 text-3xl font-extrabold tracking-tight tabular-nums">
              {fmtMAD(stats.salaire_net_total)}
            </p>
          </div>
        </Card>

        {/* Donut */}
        <Card title="Répartition globale" subtitle="Présences · absences · retards">
          {totalChart === 0 ? (
            <p className="py-12 text-center text-sm text-secondary-500">Aucune donnée disponible</p>
          ) : (
            <>
              <div className="relative">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={dataChart}
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={92}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                    >
                      {dataChart.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: 12,
                        border: "1px solid #e2e8f0",
                        boxShadow: "0 12px 28px -6px rgb(16 24 40 / 0.12)",
                        fontSize: 13,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-extrabold tracking-tight text-secondary-900 tabular-nums">
                    {totalChart}
                  </span>
                  <span className="text-xs text-secondary-500">événements</span>
                </div>
              </div>

              <ul className="mt-4 space-y-2">
                {dataChart.map((d) => {
                  const pct = totalChart > 0 ? Math.round((d.value / totalChart) * 100) : 0;
                  return (
                    <li key={d.name} className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-secondary-600">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
                        {d.name}
                      </span>
                      <span className="font-semibold text-secondary-900 tabular-nums">
                        {d.value} <span className="text-secondary-400">· {pct}%</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
