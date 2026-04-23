'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { getSession, updateSession } from '@/lib/firestore';
import '@/styles/clients.css';

export default function SessionDetailPage() {
  const { sessionId } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid || !sessionId) return;

    async function load() {
      const data = await getSession(user.uid, sessionId);
      if (!data) {
        router.replace('/dashboard');
        return;
      }
      setSession(data);
      setLoading(false);
    }
    load();
  }, [user?.uid, sessionId, router]);

  if (loading) return <div className="empty-state"><p>Laden...</p></div>;
  if (!session) return null;

  return (
    <>
      <div className="client-detail__header">
        <button className="client-detail__back" onClick={() => router.back()}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Terug
        </button>
        <div className="client-detail__info">
          <h1 className="client-detail__name">{session.title || 'Gesprek'}</h1>
          <p className="client-detail__status">{session.clientName || 'Niet gekoppeld'} · {session.type || ''}</p>
        </div>
      </div>

      {/* Placeholder for Phase 2: AudioRecorder + Timeline */}
      <div className="dash-card" style={{ marginBottom: 'var(--space-lg)' }}>
        <div className="dash-card__header">
          <h2 className="dash-card__title">Opname</h2>
        </div>
        <div className="dash-card__body" style={{ padding: 'var(--space-2xl)', textAlign: 'center' }}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: 'var(--color-danger)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto var(--space-lg)',
            cursor: 'pointer',
            boxShadow: '0 0 0 8px rgba(239, 68, 68, 0.15)',
            transition: 'all 0.3s ease'
          }}>
            <svg viewBox="0 0 24 24" fill="white" width="32" height="32">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" stroke="white" strokeWidth="2" fill="none" />
            </svg>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
            Audio-opname wordt beschikbaar in Fase 2
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-xs)', marginTop: 'var(--space-xs)' }}>
            Status: {session.status}
          </p>
        </div>
      </div>

      {/* Notes placeholder */}
      <div className="dash-card">
        <div className="dash-card__header">
          <h2 className="dash-card__title">Notities & Tijdlijn</h2>
        </div>
        <div className="dash-card__body">
          <div className="dash-card__empty">
            Notities en tijdlijn worden beschikbaar in Fase 2
          </div>
        </div>
      </div>
    </>
  );
}
