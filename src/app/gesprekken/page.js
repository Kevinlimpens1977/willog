'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { getRecentSessions } from '@/lib/firestore';
import { formatDateShort, formatTime, getInitials } from '@/lib/utils';
import Link from 'next/link';
import '@/styles/clients.css';

export default function GesprekkenPage() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;
    async function load() {
      const data = await getRecentSessions(user.uid, 50);
      setSessions(data);
      setLoading(false);
    }
    load();
  }, [user?.uid]);

  return (
    <>
      <div className="clients-page__header">
        <h1 className="clients-page__title">Gesprekken</h1>
        <Link href="/gesprekken/nieuw" className="btn btn--primary">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Nieuw gesprek
        </Link>
      </div>

      <div className="dash-card">
        <div className="dash-card__body">
          {loading ? (
            <div className="dash-card__empty">Laden...</div>
          ) : sessions.length === 0 ? (
            <div className="empty-state">
              <h3 className="empty-state__title">Nog geen gesprekken</h3>
              <p className="empty-state__text">Start je eerste gesprek om te beginnen</p>
              <Link href="/gesprekken/nieuw" className="btn btn--primary">Eerste gesprek</Link>
            </div>
          ) : (
            sessions.map((session) => (
              <Link key={session.id} href={`/gesprekken/${session.id}`} className="session-item">
                <div className="session-item__avatar">{getInitials(session.clientName || '?')}</div>
                <div className="session-item__info">
                  <div className="session-item__name">{session.clientName || 'Niet gekoppeld'}</div>
                  <div className="session-item__case">{session.title || 'Gesprek'}</div>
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
    </>
  );
}
