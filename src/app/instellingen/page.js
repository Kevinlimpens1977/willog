'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import '@/styles/clients.css';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <>
      <h1 className="clients-page__title" style={{ marginBottom: 'var(--space-xl)' }}>Instellingen</h1>

      <div className="dash-card" style={{ marginBottom: 'var(--space-lg)' }}>
        <div className="dash-card__header">
          <h2 className="dash-card__title">Profiel</h2>
        </div>
        <div className="dash-card__body" style={{ padding: 'var(--space-lg)' }}>
          <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
            <div>
              <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>Naam</span>
              <p style={{ fontWeight: 'var(--font-weight-semibold)' }}>{user?.displayName || 'Niet ingesteld'}</p>
            </div>
            <div>
              <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>E-mailadres</span>
              <p style={{ fontWeight: 'var(--font-weight-semibold)' }}>{user?.email}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="dash-card" style={{ marginBottom: 'var(--space-lg)' }}>
        <div className="dash-card__header">
          <h2 className="dash-card__title">Privacy & Gegevens</h2>
        </div>
        <div className="dash-card__body" style={{ padding: 'var(--space-lg)' }}>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', marginBottom: 'var(--space-md)' }}>
            Data-export en bewaartermijnen worden beschikbaar in Fase 3.
          </p>
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card__header">
          <h2 className="dash-card__title">Account</h2>
        </div>
        <div className="dash-card__body" style={{ padding: 'var(--space-lg)' }}>
          {!showConfirm ? (
            <button className="btn btn--danger" onClick={() => setShowConfirm(true)}>
              Uitloggen
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>Weet je het zeker?</span>
              <button className="btn btn--danger" onClick={logout}>Ja, uitloggen</button>
              <button className="btn btn--secondary" onClick={() => setShowConfirm(false)}>Annuleren</button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
