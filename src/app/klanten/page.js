'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { getClients, createClient } from '@/lib/firestore';
import { getInitials, matchesSearch } from '@/lib/utils';
import '@/styles/clients.css';

export default function ClientsPage() {
  const { user } = useAuth();
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', displayName: '', notes: '', tags: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user?.uid) return;
    loadClients();
  }, [user?.uid]);

  async function loadClients() {
    try {
      const data = await getClients(user.uid);
      setClients(data);
    } catch (err) {
      console.error('Cliënten laden mislukt:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateClient(e) {
    e.preventDefault();
    if (!formData.name.trim()) return;
    setSaving(true);
    try {
      await createClient(user.uid, {
        name: formData.name.trim(),
        displayName: formData.displayName.trim() || formData.name.trim(),
        notes: formData.notes.trim(),
        tags: formData.tags ? formData.tags.split(',').map(t => t.trim()).filter(Boolean) : []
      });
      setShowModal(false);
      setFormData({ name: '', displayName: '', notes: '', tags: '' });
      await loadClients();
    } catch (err) {
      console.error('Cliënt aanmaken mislukt:', err);
    } finally {
      setSaving(false);
    }
  }

  const filtered = clients.filter(c => matchesSearch(c, search));

  return (
    <>
      <div className="clients-page__header">
        <h1 className="clients-page__title">Cliënten</h1>
        <button className="btn btn--primary" onClick={() => setShowModal(true)} id="btn-nieuwe-client">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Nieuwe cliënt
        </button>
      </div>

      <div className="clients-page__toolbar">
        <div className="clients-page__search">
          <svg className="clients-page__search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            className="clients-page__search-input"
            placeholder="Zoek op naam..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            id="search-clients"
          />
        </div>
      </div>

      {loading ? (
        <div className="empty-state"><p>Laden...</p></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
            </svg>
          </div>
          <h3 className="empty-state__title">
            {search ? 'Geen cliënten gevonden' : 'Nog geen cliënten'}
          </h3>
          <p className="empty-state__text">
            {search ? 'Probeer een andere zoekterm' : 'Voeg je eerste cliënt toe om te beginnen'}
          </p>
          {!search && (
            <button className="btn btn--primary" onClick={() => setShowModal(true)}>
              Eerste cliënt toevoegen
            </button>
          )}
        </div>
      ) : (
        <div className="clients-grid">
          {filtered.map((client) => (
            <Link key={client.id} href={`/klanten/${client.id}`} className="client-card">
              <div className="client-card__avatar">{getInitials(client.name)}</div>
              <div className="client-card__info">
                <div className="client-card__name">{client.displayName || client.name}</div>
                <div className="client-card__meta">
                  {client.tags?.length > 0 ? client.tags.join(', ') : 'Geen tags'}
                </div>
              </div>
              <span className={`client-card__status client-card__status--${client.status || 'actief'}`}>
                {client.status || 'actief'}
              </span>
              <div className="client-card__arrow">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Create Client Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal__header">
              <h2 className="modal__title">Nieuwe cliënt</h2>
              <button className="modal__close" onClick={() => setShowModal(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleCreateClient}>
              <div className="modal__body">
                <div className="form-group">
                  <label className="form-label" htmlFor="client-name">Naam *</label>
                  <input
                    id="client-name"
                    className="form-input"
                    placeholder="Volledige naam"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    autoFocus
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="client-display">Roepnaam</label>
                  <input
                    id="client-display"
                    className="form-input"
                    placeholder="Hoe noem je deze cliënt?"
                    value={formData.displayName}
                    onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="client-notes">Notities</label>
                  <textarea
                    id="client-notes"
                    className="form-textarea"
                    placeholder="Eventuele context of opmerkingen"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="client-tags">Tags (kommagescheiden)</label>
                  <input
                    id="client-tags"
                    className="form-input"
                    placeholder="bijv. LVB, gezinsbegeleiding"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal__footer">
                <button type="button" className="btn btn--secondary" onClick={() => setShowModal(false)}>
                  Annuleren
                </button>
                <button type="submit" className="btn btn--primary" disabled={saving}>
                  {saving ? 'Opslaan...' : 'Cliënt toevoegen'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
