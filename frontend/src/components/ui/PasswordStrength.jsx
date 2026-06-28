import React from 'react';

const PasswordStrength = ({ password }) => {
  const getPasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: '', color: '' };
    
    let score = 0;
    
    // Longueur
    if (pwd.length >= 8) score++;
    if (pwd.length >= 12) score++;
    
    // Majuscules et minuscules
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score++;
    
    // Chiffres
    if (/\d/.test(pwd)) score++;
    
    // Caractères spéciaux
    if (/[!@#$%^&*(),.?":{}|<>]/.test(pwd)) score++;
    
    if (score <= 2) return { score: 1, label: 'Faible', color: 'bg-error-500' };
    if (score <= 3) return { score: 2, label: 'Moyen', color: 'bg-warning-500' };
    if (score <= 4) return { score: 3, label: 'Bon', color: 'bg-primary-500' };
    return { score: 4, label: 'Excellent', color: 'bg-success-500' };
  };
  
  const strength = getPasswordStrength(password);
  
  if (!password) return null;
  
  return (
    <div className="mt-2">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xs font-medium text-secondary-600">
          Force du mot de passe:
        </span>
        <span className={`text-xs font-semibold ${
          strength.score === 1 ? 'text-error-600' :
          strength.score === 2 ? 'text-warning-600' :
          strength.score === 3 ? 'text-primary-600' :
          'text-success-600'
        }`}>
          {strength.label}
        </span>
      </div>
      
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
              level <= strength.score ? strength.color : 'bg-neutral-200'
            }`}
          />
        ))}
      </div>
      
      <div className="mt-2 text-xs text-secondary-600 space-y-1">
        <p className={password.length >= 8 ? 'text-success-600' : ''}>
          {password.length >= 8 ? '✓' : '○'} Au moins 8 caractères
        </p>
        <p className={/[a-z]/.test(password) && /[A-Z]/.test(password) ? 'text-success-600' : ''}>
          {/[a-z]/.test(password) && /[A-Z]/.test(password) ? '✓' : '○'} Majuscules et minuscules
        </p>
        <p className={/\d/.test(password) ? 'text-success-600' : ''}>
          {/\d/.test(password) ? '✓' : '○'} Au moins un chiffre
        </p>
        <p className={/[!@#$%^&*(),.?":{}|<>]/.test(password) ? 'text-success-600' : ''}>
          {/[!@#$%^&*(),.?":{}|<>]/.test(password) ? '✓' : '○'} Au moins un caractère spécial
        </p>
      </div>
    </div>
  );
};

export default PasswordStrength;
