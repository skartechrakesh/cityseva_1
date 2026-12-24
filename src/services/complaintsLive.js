import {
  collection,
  doc,
  addDoc,
  updateDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';

const complaintsCol = collection(db, 'complaints');

export function subscribeToComplaints(onData, onError) {
  const q = query(complaintsCol, orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      onData(items);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export async function createComplaintLive(payload) {
  const refCode = `CS-${Math.floor(1000 + Math.random() * 9000)}`;
  const docRef = await addDoc(complaintsCol, {
    refCode,
    status: 'Pending',
    priority: payload.priority || 'Medium',
    category: payload.category || 'Roads',
    ward: payload.ward || 'Ward 12',
    title: payload.title,
    description: payload.description,
    photoDataUrl: payload.photoDataUrl || null,
    coords: payload.coords || null,
    assignedDepartment: null,
    targetDate: null,
    proofDataUrl: null,
    workNote: '',
    timeline: [
      {
        stage: 'Reported',
        by: 'Citizen',
        note: 'Complaint submitted via CitySeva',
        at: new Date().toISOString(),
      },
    ],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return { id: docRef.id, refCode };
}

export async function updateComplaintLive(id, patch, eventEntry) {
  const ref = doc(db, 'complaints', id);
  const updates = {
    ...patch,
    updatedAt: serverTimestamp(),
  };
  if (eventEntry) {
    updates.timeline = eventEntry;
  }
  await updateDoc(ref, updates);
}