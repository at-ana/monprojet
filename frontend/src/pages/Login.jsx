import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import axios from "axios";
import {
  Sparkles,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  Clock,
  BarChart3,
  ArrowRight,
} from "lucide-react";
import { Button, showToast } from "../components/ui";

const loginSchema = yup
  .object({
    email: yup.string().email("Veuillez entrer un email valide").required("L'email est requis"),
    password: yup
      .string()
      .min(6, "Le mot de passe doit contenir au moins 6 caractères")
      .required("Le mot de passe est requis"),
  })
  .required();

const HIGHLIGHTS = [
  { icon: Clock, title: "Présences en temps réel", text: "Pointage QR, retards et absences centralisés." },
  { icon: ShieldCheck, title: "Congés & validations", text: "Workflows d'approbation clairs et traçables." },
  { icon: BarChart3, title: "Paie & indicateurs", text: "Fiches de paie et KPI RH en un coup d'œil." },
];

export default function Login({ onLogin }) {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(loginSchema) });

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const res = await axios.post("http://localhost:8000/api/auth/login/", {
        email: data.email,
        password: data.password,
      });
      const { access, refresh, user } = res.data;
      localStorage.setItem("access_token", access);
      localStorage.setItem("refresh_token", refresh);
      localStorage.setItem("user", JSON.stringify(user));
      showToast.success(`Bienvenue ${user.prenom} ${user.nom} !`);
      if (onLogin) onLogin(user);
      window.location.href = "/dashboard";
    } catch (err) {
      console.error("Erreur de connexion:", err);
      if (err.response?.status === 401) {
        showToast.error("Email ou mot de passe incorrect");
      } else if (err.response?.data?.detail) {
        showToast.error(err.response.data.detail);
      } else {
        showToast.error("Une erreur est survenue. Veuillez réessayer.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const fieldClass = (hasError) =>
    `w-full rounded-xl border bg-white py-3 pl-11 pr-3 text-sm text-secondary-900 shadow-xs transition-all duration-200 placeholder:text-secondary-400 focus:outline-none focus:ring-2 ${
      hasError
        ? "border-error-400 focus:border-error-500 focus:ring-error-500/30"
        : "border-secondary-300 focus:border-primary-500 focus:ring-primary-500/30"
    }`;

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-secondary-950 bg-grid-slate lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-primary-600/30 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 -right-16 h-96 w-96 rounded-full bg-primary-500/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 shadow-ring-primary">
            <Sparkles className="h-6 w-6 text-white" strokeWidth={2.4} />
          </div>
          <div className="leading-tight">
            <p className="font-display text-xl font-extrabold tracking-tight text-white">Nexora</p>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-primary-300/80">
              HR Suite
            </p>
          </div>
        </div>

        <div className="relative max-w-md">
          <h2 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-white">
            La gestion RH,<br />
            <span className="bg-gradient-to-r from-primary-300 to-primary-500 bg-clip-text text-transparent">
              simple et puissante.
            </span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-secondary-300">
            Présences, congés, paie et indicateurs réunis dans une seule plateforme pensée pour vos
            équipes.
          </p>

          <div className="mt-10 space-y-5">
            {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-primary-300">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-white">{title}</p>
                  <p className="text-sm text-secondary-400">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-secondary-500">
          © 2026 Nexora HR Suite. Tous droits réservés.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center bg-secondary-50 px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          {/* Mobile brand */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 shadow-ring-primary">
              <Sparkles className="h-6 w-6 text-white" strokeWidth={2.4} />
            </div>
            <p className="font-display text-xl font-extrabold tracking-tight text-secondary-900">
              Nexora <span className="font-medium text-secondary-400">HR</span>
            </p>
          </div>

          <div className="rounded-3xl border border-secondary-200/80 bg-white p-7 shadow-lg sm:p-9">
            <div className="mb-7">
              <h1 className="text-2xl font-extrabold tracking-tight text-secondary-900">
                Connexion à votre espace
              </h1>
              <p className="mt-1.5 text-sm text-secondary-500">
                Entrez vos identifiants pour accéder au tableau de bord.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-secondary-700">
                  Adresse email <span className="text-error-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-secondary-400" />
                  <input
                    type="email"
                    autoComplete="email"
                    placeholder="exemple@entreprise.com"
                    disabled={isLoading}
                    {...register("email")}
                    className={fieldClass(errors.email)}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1.5 text-sm text-error-600">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-secondary-700">
                  Mot de passe <span className="text-error-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-secondary-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    disabled={isLoading}
                    {...register("password")}
                    className={`${fieldClass(errors.password)} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg p-2 text-secondary-400 transition-colors hover:bg-secondary-100 hover:text-secondary-700"
                    aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1.5 text-sm text-error-600">{errors.password.message}</p>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={isLoading}
                disabled={isLoading}
                icon={!isLoading ? <ArrowRight className="h-4 w-4" /> : undefined}
                className="!flex-row-reverse mt-1"
              >
                {isLoading ? "Connexion en cours..." : "Se connecter"}
              </Button>
            </form>

            <div className="mt-6 flex items-center gap-2 rounded-xl bg-secondary-50 px-4 py-3 text-xs text-secondary-500">
              <ShieldCheck className="h-4 w-4 shrink-0 text-success-600" />
              Mot de passe oublié ? Contactez votre administrateur RH.
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-secondary-400 lg:hidden">
            © 2026 Nexora HR Suite. Tous droits réservés.
          </p>
        </div>
      </div>
    </div>
  );
}
