import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDFonjTX15md3Uz9LXNY-cGSk39Py5Gge0',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'cityseva-3cb9a.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'cityseva-3cb9a',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'cityseva-3cb9a.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '888531838131',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:888531838131:web:65c926c002e5ab8e853cc6',
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);