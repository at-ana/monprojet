import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import API from "../api";
import { Button, Input, Card, showToast } from "../components/ui";
import PasswordStrength from "../components/ui/PasswordStrength";

// Schéma de validation
const changePasswordSchema = yup.object({
  ancien_mdp: yup
    .string()
    .required("L'ancien mot de passe est requis"),
  nouveau_mdp: yup
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères")
    .matches(/[a-z]/, "Le mot de passe doit contenir au moins une minuscule")
    .matches(/[A-Z]/, "Le mot de passe doit contenir au moins une majuscule")
    .matches(/\d/, "Le mot de passe doit contenir au moins un chiffre")
    .matches(/[!@#$%^&*(),.?":{}|<>]/, "Le mot de passe doit contenir au moins un caractère spécial")
    .required("Le nouveau mot de passe est requis"),
  confirmation: yup
    .string()
    .oneOf([yup.ref('nouveau_mdp'), null], "Les mots de passe ne correspondent pas")
    .required("La confirmation du mot de passe est requise"),
}).required();

export default function ChangePassword({ user }) {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(changePasswordSchema),
  });

  const nouveauMdp = watch("nouveau_mdp", "");

  const onSubmit = async (data) => {
    setIsLoading(true);

    try {
      const response = await API.post("change-password/", {
        ancien_mdp: data.ancien_mdp,
        nouveau_mdp: data.nouveau_mdp,
        confirmation: data.confirmation,
      });

      showToast.success(response.data.message || "Mot de passe changé avec succès!");
      reset();

      // Redirection après succès
      setTimeout(() => navigate("/profil"), 1500);
    } catch (error) {
      console.error("Erreur changement mot de passe:", error);
      
      if (error.response?.data?.error) {
        showToast.error(error.response.data.error);
      } else {
        showToast.error("Une erreur est survenue lors du changement de mot de passe");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <Card title="Changer le mot de passe" subtitle="Assurez-vous d'utiliser un mot de passe sécurisé">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Ancien mot de passe */}
          <div className="relative">
            <Input
              label="Ancien mot de passe"
              type={showOldPassword ? "text" : "password"}
              placeholder="Entrez votre ancien mot de passe"
              error={errors.ancien_mdp?.message}
              disabled={isLoading}
              {...register("ancien_mdp")}
            />
            <button
              type="button"
              onClick={() => setShowOldPassword(!showOldPassword)}
              className="absolute right-3 top-9 text-secondary-500 hover:text-secondary-700 focus:outline-none"
            >
              {showOldPassword ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>

          {/* Nouveau mot de passe */}
          <div className="relative">
            <Input
              label="Nouveau mot de passe"
              type={showNewPassword ? "text" : "password"}
              placeholder="Entrez votre nouveau mot de passe"
              error={errors.nouveau_mdp?.message}
              disabled={isLoading}
              {...register("nouveau_mdp")}
            />
            <button
              type="button"
              onClick={() => setShowNewPassword(!showNewPassword)}
              className="absolute right-3 top-9 text-secondary-500 hover:text-secondary-700 focus:outline-none"
            >
              {showNewPassword ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
            {!errors.nouveau_mdp && <PasswordStrength password={nouveauMdp} />}
          </div>

          {/* Confirmation */}
          <div className="relative">
            <Input
              label="Confirmer le nouveau mot de passe"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirmez votre nouveau mot de passe"
              error={errors.confirmation?.message}
              disabled={isLoading}
              {...register("confirmation")}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-9 text-secondary-500 hover:text-secondary-700 focus:outline-none"
            >
              {showConfirmPassword ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>

          {/* Boutons d'action */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => navigate("/profil")}
              disabled={isLoading}
              className="flex-1"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={isLoading}
              disabled={isLoading}
              className="flex-1"
            >
              {isLoading ? "Changement en cours..." : "Changer le mot de passe"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

