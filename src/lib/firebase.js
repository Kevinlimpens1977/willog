import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyB_q4Hd712VpuXIlYryVLBfzAL7uHGFugY",
  authDomain: "willog-b9d9c.firebaseapp.com",
  projectId: "willog-b9d9c",
  storageBucket: "willog-b9d9c.firebasestorage.app",
  messagingSenderId: "704227127488",
  appId: "1:704227127488:web:f399efeb832cc6be0cbd25",
  measurementId: "G-XZC82QFJ9E"
};

// Initialize Firebase (singleton)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Enable offline persistence for Firestore
if (typeof window !== 'undefined') {
  enableIndexedDbPersistence(db).catch((err) => {
    if (err.code === 'failed-precondition') {
      console.warn('Firestore persistence failed: multiple tabs open');
    } else if (err.code === 'unimplemented') {
      console.warn('Firestore persistence not supported in this browser');
    }
  });
}

export default app;
