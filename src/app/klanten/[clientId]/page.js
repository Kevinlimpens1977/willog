'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { getClient, getSessionsForClient, getActionItemsForClient, updateClient } from '@/lib/firestore';
import { formatDateShort, formatTime, getInitials } from '@/lib/utils';
import '@/styles/clients.css';

export default function ClientDetailPage() {
  const { clientId } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const [client, setClient] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [actionItems, setActionItems] = useState([]);
  const [activeTab, setActiveTab] = useState('overzicht');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid || !clientId) return;

    async function loadData() {
      try {
        const [clientData, sessionsData, actionsData] = await Promise.all([
          getClient(user.uid, clientId),
          getSessionsForClient(user.uid, clientId),
          getActionItemsForClient(user.uid, clientId)
        ]);
        if (!clientData) {
          router.replace('/klanten');
          return;
        }
        setClient(clientData);
        setSessions(sessionsData);
        setActionItems(actionsData);
      } catch (err) {
        console.error('Cliënt laden mislukt:', err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [user?.uid, clientId, router]);

  if (loading) {
    return <div className="empty-state"><p>Laden...</p></div>;
  }

  if (!client) return null;

  const tabs = [
    { id: 'overzicht', label: 'Overzicht' },
    { id: 'gesprekken', label: `Gesprekken (${sessions.length})` },
    { id: 'acties', label: `Actiepunten (${actionItems.filter(a => a.status === 'open').length})` },
    { id: 'rapporten', label: 'Rapporten' },
  ];

  return (
    <>
      {/* Header */}
      <div className="client-detail__header">
        <Link href="/klanten" className="client-detail__back">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Terug
        </Link>
        <div className="client-detail__info">
          <h1 className="client-detail__name">{client.displayName || client.name}</h1>
          <p className="client-detail__status">
            {client.tags?.length > 0 ? client.tags.join(' · ') : 'Geen tags'} · Status: {client.status}
          </p>
        </div>
        <div className="client-detail__actions">
          <Link href={`/gesprekken/nieuw?clientId=${clientId}`} className="btn btn--primary">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            </svg>
            Nieuw gesprek
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overzicht' && (
        <div>
          <div className="dash-card" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="dash-card__header">
              <h2 className="dash-card__title">Cliëntgegevens</h2>
            </div>
            <div className="dash-card__body" style={{ padding: 'var(--space-lg)' }}>
              <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
                <div>
                  <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>Naam</span>
                  <p style={{ fontWeight: 'var(--font-weight-semibold)' }}>{client.name}</p>
                </div>
                {client.displayName && client.displayName !== client.name && (
                  <div>
                    <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>Roepnaam</span>
                    <p style={{ fontWeight: 'var(--font-weight-semibold)' }}>{client.displayName}</p>
                  </div>
                )}
                {client.notes && (
                  <div>
                    <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>Notities</span>
                    <p style={{ whiteSpace: 'pre-wrap' }}>{client.notes}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="stats-bar">
            <div className="stat-card">
              <div className="stat-card__icon stat-card__icon--sessions">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                  <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                </svg>
              </div>
              <div>
                <div className="stat-card__value">{sessions.length}</div>
                <div className="stat-card__label">Gesprekken</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-card__icon stat-card__icon--actions">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <div>
                <div className="stat-card__value">{actionItems.filter(a => a.status === 'open').length}</div>
                <div className="stat-card__label">Open acties</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'gesprekken' && (
        <div className="dash-card">
          <div className="dash-card__body">
            {sessions.length === 0 ? (
              <div className="dash-card__empty">
                <p>Nog geen gesprekken met deze cliënt</p>
              </div>
            ) : (
              sessions.map((session) => (
                <Link key={session.id} href={`/gesprekken/${session.id}`} className="session-item">
                  <div className="session-item__avatar">{getInitials(client.name)}</div>
                  <div className="session-item__info">
                    <div className="session-item__name">{session.title || 'Gesprek'}</div>
                    <div className="session-item__case">{session.type || session.caseLabel || ''}</div>
                  </div>
                  <div className="session-item__meta">
                    <div className="session-item__date">{formatDateShort(session.createdAt)}</div>
                    <div className="session-item__time">{formatTime(session.createdAt)}</div>
                  </div>
                  <div className="session-item__arrow">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'acties' && (
        <div className="dash-card">
          <div className="dash-card__body">
            {actionItems.length === 0 ? (
              <div className="dash-card__empty">
                <p>Geen actiepunten voor deze cliënt</p>
              </div>
            ) : (
              actionItems.map((item) => (
                <div key={item.id} className="action-item">
                  <button
                    className={`action-item__checkbox ${item.status === 'afgerond' ? 'action-item__checkbox--done' : ''}`}
                    aria-label="Markeer als afgerond"
                  />
                  <div className="action-item__content">
                    <div className="action-item__title">{item.title}</div>
                    <div className="action-item__client">{item.description || ''}</div>
                  </div>
                  {item.dueDate && (
                    <span className="action-item__due">{formatDateShort(item.dueDate)}</span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'rapporten' && (
        <div className="empty-state">
          <div className="empty-state__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="48" height="48">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </div>
          <h3 className="empty-state__title">Rapporten komen in Fase 4</h3>
          <p className="empty-state__text">Contactjournaal en bezoekvoorbereiding worden hier beschikbaar.</p>
        </div>
      )}
    </>
  );
}
