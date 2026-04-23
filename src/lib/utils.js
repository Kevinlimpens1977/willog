/**
 * Format a Firestore Timestamp or Date to a readable date string
 */
export function formatDate(timestamp) {
  if (!timestamp) return '';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleDateString('nl-NL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

/**
 * Format a Firestore Timestamp or Date to a short date string
 */
export function formatDateShort(timestamp) {
  if (!timestamp) return '';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleDateString('nl-NL', {
    day: 'numeric',
    month: 'short'
  });
}

/**
 * Format a Firestore Timestamp or Date to time string
 */
export function formatTime(timestamp) {
  if (!timestamp) return '';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleTimeString('nl-NL', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Format duration in seconds to mm:ss or hh:mm:ss
 */
export function formatDuration(seconds) {
  if (!seconds || seconds <= 0) return '00:00';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Get initials from a name (for avatars)
 */
export function getInitials(name) {
  if (!name) return '?';
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

/**
 * Leefgebieden labels
 */
export const LEEFGEBIEDEN = {
  wonen: 'Wonen & woonomgeving',
  financien: 'Financiën & administratie',
  sociaal: 'Sociaal netwerk & relaties',
  gezondheid: 'Gezondheid & welzijn',
  dagbesteding: 'Dagbesteding / werk / school',
  huishouding: 'Huishouding & zelfzorg',
  zelfstandigheid: 'Zelfstandigheid & regie',
  overig: 'Overig'
};

/**
 * Session type labels
 */
export const SESSION_TYPES = {
  huisbezoek: 'Huisbezoek',
  telefonisch: 'Telefonisch',
  kantoor: 'Kantoor',
  online: 'Online'
};

/**
 * Note type labels
 */
export const NOTE_TYPES = {
  text: 'Notitie',
  voice: 'Spraaknotitie',
  observation: 'Observatie',
  followup: 'Vervolgactie',
  quote: 'Belangrijke quote',
  private: 'Privé-opmerking'
};

/**
 * Generate a simple search filter
 */
export function matchesSearch(item, searchTerm, fields = ['name', 'displayName', 'title']) {
  if (!searchTerm) return true;
  const term = searchTerm.toLowerCase();
  return fields.some(field => {
    const value = item[field];
    return value && value.toLowerCase().includes(term);
  });
}
