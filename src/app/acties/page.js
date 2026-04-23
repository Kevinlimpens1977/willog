'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { getOpenActionItems, updateActionItem } from '@/lib/firestore';
import { formatDateShort } from '@/lib/utils';
import '@/styles/clients.css';

export default function ActionsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;
    loadItems();
  }, [user?.uid]);

  async function loadItems() {
    try {
      const data = await getOpenActionItems(user.uid, 50);
      setItems(data);
    } catch (err) {
      console.error('Actiepunten laden mislukt:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleToggle(itemId) {
    try {
      await updateActionItem(user.uid, itemId, { status: 'afgerond' });
      setItems(items.filter(i => i.id !== itemId));
    } catch (err) {
      console.error('Status wijzigen mislukt:', err);
    }
  }

  return (
    <>
      <div className="clients-page__header">
        <h1 className="clients-page__title">Actiepunten & Agenda</h1>
      </div>

      <div className="tabs" style={{ marginBottom: 'var(--space-lg)' }}>
        <button className="tab tab--active">Open actiepunten ({items.length})</button>
        <button className="tab">Agenda-afspraken</button>
      </div>

      <div className="dash-card">
        <div className="dash-card__body">
          {loading ? (
            <div className="dash-card__empty">Laden...</div>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <h3 className="empty-state__title">Geen openstaande actiepunten</h3>
              <p className="empty-state__text">Actiepunten worden aangemaakt vanuit gesprekken</p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="action-item">
                <button
                  className="action-item__checkbox"
                  onClick={() => handleToggle(item.id)}
                  aria-label={`Markeer "${item.title}" als afgerond`}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" width="12" height="12" style={{ opacity: 0 }}>
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </button>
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
    </>
  );
}
