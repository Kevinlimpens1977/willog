import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  onSnapshot,
  writeBatch
} from 'firebase/firestore';
import { db } from './firebase';

// ============================================
// CLIENTS
// ============================================

export async function createClient(uid, data) {
  const ref = collection(db, 'users', uid, 'clients');
  return await addDoc(ref, {
    ...data,
    status: 'actief',
    tags: data.tags || [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
}

export async function getClient(uid, clientId) {
  const ref = doc(db, 'users', uid, 'clients', clientId);
  const snap = await getDoc(ref);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function getClients(uid) {
  const ref = collection(db, 'users', uid, 'clients');
  const q = query(ref, orderBy('updatedAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function updateClient(uid, clientId, data) {
  const ref = doc(db, 'users', uid, 'clients', clientId);
  return await updateDoc(ref, {
    ...data,
    updatedAt: serverTimestamp()
  });
}

export async function deleteClient(uid, clientId) {
  // Delete client document (cascade delete handled separately)
  const ref = doc(db, 'users', uid, 'clients', clientId);
  return await deleteDoc(ref);
}

export function subscribeToClients(uid, callback) {
  const ref = collection(db, 'users', uid, 'clients');
  const q = query(ref, orderBy('updatedAt', 'desc'));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
}

// ============================================
// SESSIONS
// ============================================

export async function createSession(uid, data) {
  const ref = collection(db, 'users', uid, 'sessions');
  return await addDoc(ref, {
    ...data,
    status: 'recording',
    segmentsCount: 0,
    transcriptionStatus: 'none',
    consentRecorded: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
}

export async function getSession(uid, sessionId) {
  const ref = doc(db, 'users', uid, 'sessions', sessionId);
  const snap = await getDoc(ref);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function getSessionsForClient(uid, clientId) {
  const ref = collection(db, 'users', uid, 'sessions');
  const q = query(ref, where('clientId', '==', clientId), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getRecentSessions(uid, count = 10) {
  const ref = collection(db, 'users', uid, 'sessions');
  const q = query(ref, orderBy('createdAt', 'desc'), limit(count));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function updateSession(uid, sessionId, data) {
  const ref = doc(db, 'users', uid, 'sessions', sessionId);
  return await updateDoc(ref, {
    ...data,
    updatedAt: serverTimestamp()
  });
}

export function subscribeToRecentSessions(uid, count, callback) {
  const ref = collection(db, 'users', uid, 'sessions');
  const q = query(ref, orderBy('createdAt', 'desc'), limit(count));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
}

// ============================================
// ACTION ITEMS
// ============================================

export async function createActionItem(uid, data) {
  const ref = collection(db, 'users', uid, 'actionItems');
  return await addDoc(ref, {
    ...data,
    status: 'open',
    priority: data.priority || 'normaal',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
}

export async function getOpenActionItems(uid, count = 20) {
  const ref = collection(db, 'users', uid, 'actionItems');
  const q = query(ref, where('status', '==', 'open'), orderBy('createdAt', 'desc'), limit(count));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getActionItemsForClient(uid, clientId) {
  const ref = collection(db, 'users', uid, 'actionItems');
  const q = query(ref, where('clientId', '==', clientId), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function updateActionItem(uid, actionItemId, data) {
  const ref = doc(db, 'users', uid, 'actionItems', actionItemId);
  return await updateDoc(ref, {
    ...data,
    updatedAt: serverTimestamp()
  });
}

export function subscribeToOpenActionItems(uid, count, callback) {
  const ref = collection(db, 'users', uid, 'actionItems');
  const q = query(ref, where('status', '==', 'open'), orderBy('createdAt', 'desc'), limit(count));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
}

// ============================================
// APPOINTMENTS
// ============================================

export async function createAppointment(uid, data) {
  const ref = collection(db, 'users', uid, 'appointments');
  return await addDoc(ref, {
    ...data,
    confirmed: false,
    status: 'gepland',
    createdAt: serverTimestamp()
  });
}

export async function getUpcomingAppointments(uid, count = 10) {
  const ref = collection(db, 'users', uid, 'appointments');
  const q = query(ref, where('scheduledAt', '>=', new Date()), orderBy('scheduledAt', 'asc'), limit(count));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function updateAppointment(uid, appointmentId, data) {
  const ref = doc(db, 'users', uid, 'appointments', appointmentId);
  return await updateDoc(ref, data);
}

// ============================================
// NOTES
// ============================================

export async function createNote(uid, data) {
  const ref = collection(db, 'users', uid, 'notes');
  return await addDoc(ref, {
    ...data,
    createdAt: serverTimestamp()
  });
}

export async function getNotesForSession(uid, sessionId) {
  const ref = collection(db, 'users', uid, 'notes');
  const q = query(ref, where('sessionId', '==', sessionId), orderBy('createdAt', 'asc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// ============================================
// DASHBOARD STATS
// ============================================

export async function getDashboardStats(uid) {
  const [clients, sessions, actionItems] = await Promise.all([
    getDocs(collection(db, 'users', uid, 'clients')),
    getDocs(collection(db, 'users', uid, 'sessions')),
    getDocs(query(
      collection(db, 'users', uid, 'actionItems'),
      where('status', '==', 'open')
    ))
  ]);

  return {
    totalClients: clients.size,
    totalSessions: sessions.size,
    openActionItems: actionItems.size
  };
}
