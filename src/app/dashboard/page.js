'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { getRecentSessions, getOpenActionItems, getDashboardStats } from '@/lib/firestore';
import { formatDateShort, formatTime, getInitials } from '@/lib/utils';
import '@/styles/dashboard.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [actionItems, setActionItems] = useState([]);
  const [stats, setStats] = useState({ totalClients: 0, totalSessions: 0, openActionItems: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;

    async function loadDashboard() {
      try {
        const [sessionsData, actionsData, statsData] = await Promise.all([
          getRecentSessions(user.uid, 5),
          getOpenActionItems(user.uid, 5),
          getDashboardStats(user.uid)
        ]);
        setSessions(sessionsData);
        setActionItems(actionsData);
        setStats(statsData);
      } catch (err) {
        console.error('Dashboard laden mislukt:', err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [user?.uid]);

  const firstName = user?.displayName?.split(' ')[0] || 'Gebruiker';

  return (
    <>
      {/* Greeting */}
      <div className="dashboard__greeting">
        <h1>Welkom terug, {firstName}</h1>
        <p>Goed dat je er bent.</p>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <Link href="/gesprekken/nieuw" className="quick-action" id="qa-nieuw-gesprek">
          <div className="quick-action__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="23" />
              <line x1="8" y1="23" x2="16" y2="23" />
            </svg>
          </div>
          <span className="quick-action__label">Nieuw gesprek</span>
          <span className="quick-action__desc">Start een nieuw gesprek met een cliënt</span>
        </Link>

        <Link href="/klanten" className="quick-action" id="qa-klanten">
          <div className="quick-action__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <span className="quick-action__label">Cliënten</span>
          <span className="quick-action__desc">Bekijk en beheer je cliënten</span>
        </Link>

        <Link href="/acties" className="quick-action" id="qa-acties">
          <div className="quick-action__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <span className="quick-action__label">Actiepunten</span>
          <span className="quick-action__desc">Openstaande acties bekijken</span>
        </Link>

        <Link href="/acties" className="quick-action" id="qa-agenda">
          <div className="quick-action__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <span className="quick-action__label">Agenda</span>
          <span className="quick-action__desc">Bekijk afspraken en je planning</span>
        </Link>

        <Link href="/klanten" className="quick-action" id="qa-rapporten">
          <div className="quick-action__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>
          <span className="quick-action__label">Rapporten</span>
          <span className="quick-action__desc">Genereer rapporten en overzichten</span>
        </Link>
      </div>

      {/* Dashboard Grid */}
      <div className="dashboard__grid">
        {/* Recent Sessions */}
        <div className="dash-card">
          <div className="dash-card__header">
            <h2 className="dash-card__title">Recente gesprekken</h2>
            <Link href="/gesprekken" className="dash-card__action">Bekijk alle</Link>
          </div>
          <div className="dash-card__body">
            {loading ? (
              <div className="dash-card__empty">Laden...</div>
            ) : sessions.length === 0 ? (
              <div className="dash-card__empty">Nog geen gesprekken vastgelegd</div>
            ) : (
              sessions.map((session) => (
                <Link
                  key={session.id}
                  href={`/gesprekken/${session.id}`}
                  className="session-item"
                >
                  <div className="session-item__avatar">
                    {getInitials(session.clientName || '?')}
                  </div>
                  <div className="session-item__info">
                    <div className="session-item__name">{session.clientName || 'Onbekend'}</div>
                    <div className="session-item__case">{session.title || session.caseLabel || 'Gesprek'}</div>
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

        {/* Appointments This Week */}
        <div className="dash-card">
          <div className="dash-card__header">
            <h2 className="dash-card__title">Afspraken deze week</h2>
            <Link href="/acties" className="dash-card__action">Bekijk agenda</Link>
          </div>
          <div className="dash-card__body">
            <div className="dash-card__empty">Nog geen agenda-afspraken</div>
          </div>
        </div>

        {/* Open Action Items */}
        <div className="dash-card">
          <div className="dash-card__header">
            <h2 className="dash-card__title">Open actiepunten</h2>
            <Link href="/acties" className="dash-card__action">Bekijk alle</Link>
          </div>
          <div className="dash-card__body">
            {loading ? (
              <div className="dash-card__empty">Laden...</div>
            ) : actionItems.length === 0 ? (
              <div className="dash-card__empty">Geen openstaande actiepunten</div>
            ) : (
              actionItems.map((item) => (
                <div key={item.id} className="action-item">
                  <button className="action-item__checkbox" aria-label="Markeer als afgerond" />
                  <div className="action-item__content">
                    <div className="action-item__title">{item.title}</div>
                    <div className="action-item__client">{item.clientName || ''}</div>
                  </div>
                  {item.dueDate && (
                    <span className="action-item__due">{formatDateShort(item.dueDate)}</span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="stats-bar">
        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--clients">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
            </svg>
          </div>
          <div>
            <div className="stat-card__value">{stats.totalClients}</div>
            <div className="stat-card__label">Totaal cliënten</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--sessions">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            </svg>
          </div>
          <div>
            <div className="stat-card__value">{stats.totalSessions}</div>
            <div className="stat-card__label">Gesprekken</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--actions">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <div>
            <div className="stat-card__value">{stats.openActionItems}</div>
            <div className="stat-card__label">Open actiepunten</div>
          </div>
        </div>
      </div>
    </>
  );
}
