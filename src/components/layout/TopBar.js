'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { getInitials } from '@/lib/utils';

export default function TopBar({ onSearch }) {
  const { user } = useAuth();

  return (
    <header className="topbar">
      <div className="topbar__left">
        <div className="topbar__mobile-logo">
          <img src="/logo.png" alt="WilLog" />
          <div className="topbar__mobile-logo-text">
            <span style={{ color: 'var(--color-secondary)' }}>Wil</span>
            <span style={{ color: 'var(--color-primary)' }}>Log</span>
          </div>
        </div>
      </div>

      <div className="topbar__search">
        <svg className="topbar__search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          className="topbar__search-input"
          placeholder="Zoek cliënt, dossier of gesprek..."
          onChange={(e) => onSearch?.(e.target.value)}
          id="global-search"
        />
      </div>

      <div className="topbar__right">
        <Link href="/gesprekken/nieuw" className="topbar__cta" id="btn-nieuw-gesprek">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Nieuw gesprek
        </Link>

        <button className="topbar__notification" aria-label="Notificaties">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
        </button>

        <div className="sidebar__avatar" style={{ width: '32px', height: '32px', fontSize: 'var(--font-size-xs)' }}>
          {getInitials(user?.displayName || user?.email)}
        </div>
      </div>
    </header>
  );
}
