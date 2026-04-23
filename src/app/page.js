'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const router = useRouter();
  const { login, register, resetPassword, user } = useAuth();

  // If already logged in, redirect
  if (user) {
    router.replace('/dashboard');
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        if (!displayName.trim()) {
          setError('Vul je naam in');
          setLoading(false);
          return;
        }
        await register(email, password, displayName);
      } else {
        await login(email, password);
      }
      router.push('/dashboard');
    } catch (err) {
      const errorMessages = {
        'auth/invalid-credential': 'Onjuist e-mailadres of wachtwoord',
        'auth/user-not-found': 'Geen account gevonden met dit e-mailadres',
        'auth/wrong-password': 'Onjuist wachtwoord',
        'auth/email-already-in-use': 'Dit e-mailadres is al in gebruik',
        'auth/weak-password': 'Wachtwoord moet minimaal 6 tekens zijn',
        'auth/invalid-email': 'Ongeldig e-mailadres',
      };
      setError(errorMessages[err.code] || 'Er ging iets mis. Probeer het opnieuw.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email) {
      setError('Vul eerst je e-mailadres in');
      return;
    }
    try {
      await resetPassword(email);
      setResetSent(true);
      setError('');
    } catch {
      setError('Kon geen reset-e-mail versturen. Controleer het e-mailadres.');
    }
  };

  return (
    <div className="login-page">
      <div className="login-page__background">
        <div className="login-page__gradient" />
      </div>

      <div className="login-page__container">
        <div className="login-card">
          <div className="login-card__header">
            <img src="/logo.png" alt="WilLog" className="login-card__logo" />
            <h1 className="login-card__title">
              <span className="login-card__title--dark">Wil</span>
              <span className="login-card__title--primary">Log</span>
            </h1>
            <p className="login-card__subtitle">
              {isRegister ? 'Maak je account aan' : 'Welkom terug'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="login-card__form">
            {isRegister && (
              <div className="form-group">
                <label htmlFor="displayName" className="form-label">Naam</label>
                <input
                  id="displayName"
                  type="text"
                  className="form-input"
                  placeholder="Je volledige naam"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email" className="form-label">E-mailadres</label>
              <input
                id="email"
                type="email"
                className="form-input"
                placeholder="naam@voorbeeld.nl"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">Wachtwoord</label>
              <input
                id="password"
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>

            {error && (
              <div className="login-card__error" role="alert">
                {error}
              </div>
            )}

            {resetSent && (
              <div className="login-card__success" role="status">
                Reset-e-mail verstuurd! Check je inbox.
              </div>
            )}

            <button
              type="submit"
              className="login-card__submit"
              disabled={loading}
              id="btn-login"
            >
              {loading ? 'Even geduld...' : isRegister ? 'Account aanmaken' : 'Inloggen'}
            </button>
          </form>

          <div className="login-card__footer">
            {!isRegister && (
              <button
                type="button"
                className="login-card__link"
                onClick={handleResetPassword}
              >
                Wachtwoord vergeten?
              </button>
            )}
            <button
              type="button"
              className="login-card__link"
              onClick={() => { setIsRegister(!isRegister); setError(''); setResetSent(false); }}
            >
              {isRegister ? 'Al een account? Inloggen' : 'Nieuw account aanmaken'}
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .login-page {
          min-height: 100dvh;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
        }

        .login-page__background {
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, #0F766E 0%, #0D9488 30%, #14B8A6 60%, #5EEAD4 100%);
        }

        .login-page__gradient {
          position: absolute;
          inset: 0;
          background: 
            radial-gradient(ellipse at 20% 50%, rgba(255,255,255,0.15) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 20%, rgba(255,255,255,0.1) 0%, transparent 40%);
        }

        .login-page__container {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 420px;
          padding: var(--space-md);
        }

        .login-card {
          background: var(--bg-card);
          border-radius: var(--border-radius-lg);
          box-shadow: var(--shadow-xl);
          padding: var(--space-2xl);
        }

        .login-card__header {
          text-align: center;
          margin-bottom: var(--space-xl);
        }

        .login-card__logo {
          width: 64px;
          height: 64px;
          margin: 0 auto var(--space-md);
          object-fit: contain;
        }

        .login-card__title {
          font-size: var(--font-size-3xl);
          font-weight: var(--font-weight-bold);
          margin-bottom: var(--space-xs);
        }

        .login-card__title--dark {
          color: var(--color-secondary);
        }

        .login-card__title--primary {
          color: var(--color-primary);
        }

        .login-card__subtitle {
          color: var(--text-secondary);
          font-size: var(--font-size-sm);
        }

        .login-card__form {
          display: flex;
          flex-direction: column;
          gap: var(--space-md);
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: var(--space-xs);
        }

        .form-label {
          font-size: var(--font-size-sm);
          font-weight: var(--font-weight-medium);
          color: var(--text-secondary);
        }

        .form-input {
          padding: var(--space-sm) var(--space-md);
          border: 1px solid var(--border-color);
          border-radius: var(--border-radius-sm);
          font-size: var(--font-size-base);
          color: var(--text-primary);
          background: var(--bg-input);
          transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
        }

        .form-input::placeholder {
          color: var(--text-muted);
        }

        .form-input:focus {
          outline: none;
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px rgba(var(--color-primary-rgb), 0.1);
        }

        .login-card__error {
          padding: var(--space-sm) var(--space-md);
          background: var(--color-danger-bg);
          color: var(--color-danger);
          border-radius: var(--border-radius-sm);
          font-size: var(--font-size-sm);
        }

        .login-card__success {
          padding: var(--space-sm) var(--space-md);
          background: var(--color-success-bg);
          color: var(--color-success);
          border-radius: var(--border-radius-sm);
          font-size: var(--font-size-sm);
        }

        .login-card__submit {
          padding: var(--space-sm) var(--space-lg);
          background: var(--color-primary);
          color: var(--text-inverse);
          border-radius: var(--border-radius-sm);
          font-weight: var(--font-weight-semibold);
          font-size: var(--font-size-base);
          transition: background var(--transition-fast), transform var(--transition-fast);
          margin-top: var(--space-sm);
        }

        .login-card__submit:hover:not(:disabled) {
          background: var(--color-primary-dark);
          transform: translateY(-1px);
        }

        .login-card__submit:active:not(:disabled) {
          transform: translateY(0);
        }

        .login-card__submit:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .login-card__footer {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-sm);
          margin-top: var(--space-lg);
        }

        .login-card__link {
          color: var(--text-link);
          font-size: var(--font-size-sm);
          font-weight: var(--font-weight-medium);
          transition: color var(--transition-fast);
        }

        .login-card__link:hover {
          color: var(--color-primary-dark);
        }

        @media (max-width: 480px) {
          .login-card {
            padding: var(--space-lg);
          }
        }
      `}</style>
    </div>
  );
}
