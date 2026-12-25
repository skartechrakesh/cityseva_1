import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, initializeFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getStorage, connectStorageEmulator } from 'firebase/storage';

export const emulator = import.meta.env.VITE_DATA_MODE === 'emulator' || (!import.meta.env.VITE_DATA_MODE && import.meta.env.DEV);
const firebaseConfig = emulator ? {
  projectId: 'demo-cityseva',
  apiKey: 'demo-key',
  appId: 'demo-cityseva',
  storageBucket: 'demo-cityseva.firebasestorage.app',
} : {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDFonjTX15md3Uz9LXNY-cGSk39Py5Gge0',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'cityseva-3cb9a.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'cityseva-3cb9a',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'cityseva-3cb9a.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '888531838131',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:888531838131:web:65c926c002e5ab8e853cc6',
};

function client(name) {
  const app = initializeApp(firebaseConfig, name);
  const auth = getAuth(app);
  const db = emulator
    ? initializeFirestore(app,{experimentalForceLongPolling:true})
    : getFirestore(app);
  const storage = getStorage(app);
  if (emulator) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
    connectStorageEmulator(storage, '127.0.0.1', 9199);
  }
  return {app,auth,db,storage};
}

// Staff sign-in and sign-out must never replace a resident's browser identity.
export const {app,auth,db,storage} = client('[DEFAULT]');
export const guest = client('resident');
