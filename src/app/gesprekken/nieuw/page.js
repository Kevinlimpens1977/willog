'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { getClients, getClient, createSession } from '@/lib/firestore';
import { getInitials, SESSION_TYPES } from '@/lib/utils';
import '@/styles/clients.css';

export default function NewSessionPage() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedClientId = searchParams.get('clientId');

  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [search, setSearch] = useState('');
  const [sessionType, setSessionType] = useState('huisbezoek');
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!user?.uid) return;

    async function load() {
      const data = await getClients(user.uid);
      setClients(data);

      if (preselectedClientId) {
        const client = await getClient(user.uid, preselectedClientId);
        if (client) setSelectedClient(client);
      }
      setLoading(false);
    }
    load();
  }, [user?.uid, preselectedClientId]);

  async function handleStart() {
    setCreating(true);
    try {
      const sessionData = {
        clientId: selectedClient?.id || null,
        clientName: selectedClient?.displayName || selectedClient?.name || 'Niet gekoppeld',
        title: title.trim() || `${SESSION_TYPES[sessionType]} — ${new Date().toLocaleDateString('nl-NL')}`,
        type: sessionType,
        startedAt: new Date(),
      };
      const ref = await createSession(user.uid, sessionData);
      router.push(`/gesprekken/${ref.id}`);
    } catch (err) {
      console.error('Gesprek starten mislukt:', err);
      setCreating(false);
    }
  }

  async function handleQuickStart() {
    setCreating(true);
    try {
      const ref = await createSession(user.uid, {
        clientId: null,
        clientName: 'Niet gekoppeld',
        title: `Snel gesprek — ${new Date().toLocaleDateString('nl-NL')}`,
        type: 'huisbezoek',
        startedAt: new Date(),
      });
      router.push(`/gesprekken/${ref.id}`);
    } catch (err) {
      console.error('Snel gesprek mislukt:', err);
      setCreating(false);
    }
  }

  const filteredClients = clients.filter(c => {
    if (!search) return true;
    const term = search.toLowerCase();
    return c.name?.toLowerCase().includes(term) || c.displayName?.toLowerCase().includes(term);
  });

  return (
    <>
      <div className="clients-page__header">
        <div>
          <Link href="/dashboard" className="client-detail__back" style={{ marginBottom: 'var(--space-sm)', display: 'inline-flex' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Terug
          </Link>
          <h1 className="clients-page__title">Nieuw gesprek</h1>
        </div>
        <button
          className="btn btn--secondary"
          onClick={handleQuickStart}
          disabled={creating}
          id="btn-snel-opnemen"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
            <circle cx="12" cy="12" r="10" />
            <polygon points="10 8 16 12 10 16 10 8" fill="currentColor" />
          </svg>
          Snel opnemen
        </button>
      </div>

      {/* Step 1: Choose client */}
      {!selectedClient ? (
        <>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-md)', fontSize: 'var(--font-size-sm)' }}>
            Kies een cliënt of gebruik "Snel opnemen" om later te koppelen.
          </p>
          <div className="clients-page__toolbar">
            <div className="clients-page__search">
              <svg className="clients-page__search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                className="clients-page__search-input"
                placeholder="Zoek cliënt..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                autoFocus
              />
            </div>
          </div>

          {loading ? (
            <div className="empty-state"><p>Laden...</p></div>
          ) : (
            <div className="clients-grid">
              {filteredClients.map((client) => (
                <button
                  key={client.id}
                  className="client-card"
                  onClick={() => setSelectedClient(client)}
                  style={{ textAlign: 'left' }}
                >
                  <div className="client-card__avatar">{getInitials(client.name)}</div>
                  <div className="client-card__info">
                    <div className="client-card__name">{client.displayName || client.name}</div>
                    <div className="client-card__meta">{client.tags?.join(', ') || ''}</div>
                  </div>
                  <div className="client-card__arrow">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        /* Step 2: Configure and start */
        <>
          <div className="dash-card" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="dash-card__body" style={{ padding: 'var(--space-lg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
                <div className="client-card__avatar" style={{ width: '48px', height: '48px' }}>
                  {getInitials(selectedClient.name)}
                </div>
                <div>
                  <div style={{ fontWeight: 'var(--font-weight-semibold)', fontSize: 'var(--font-size-lg)' }}>
                    {selectedClient.displayName || selectedClient.name}
                  </div>
                  <button
                    style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-primary)', background: 'none', border: 'none', cursor: 'pointer' }}
                    onClick={() => setSelectedClient(null)}
                  >
                    Andere cliënt kiezen
                  </button>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="form-label" htmlFor="session-type">Type contact</label>
                <select
                  id="session-type"
                  className="form-select"
                  value={sessionType}
                  onChange={(e) => setSessionType(e.target.value)}
                >
                  {Object.entries(SESSION_TYPES).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="session-title">Titel (optioneel)</label>
                <input
                  id="session-title"
                  className="form-input"
                  placeholder="Automatisch gegenereerd als je dit leeg laat"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
            </div>
          </div>

          <button
            className="btn btn--primary"
            onClick={handleStart}
            disabled={creating}
            id="btn-start-gesprek"
            style={{ fontSize: 'var(--font-size-lg)', padding: 'var(--space-md) var(--space-xl)' }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            </svg>
            {creating ? 'Starten...' : 'Gesprek starten'}
          </button>
        </>
      )}
    </>
  );
}
