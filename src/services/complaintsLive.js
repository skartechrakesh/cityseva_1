import {locationFields} from '../location';
import { collection, doc, onSnapshot, query, where, serverTimestamp, writeBatch } from 'firebase/firestore';
import { ref, uploadString, getBlob } from 'firebase/storage';
import { db as staffDb, storage as staffStorage } from '../firebase';

export const reference = () => 'CS-' + crypto.randomUUID().replaceAll('-', '').slice(0,20).toUpperCase();

export function subscribeToComplaints(session, onData, onError, onConnection) {
  const {role, team, uid, db = staffDb} = session;
  const tickets = collection(db, role === 'public' ? 'tracker' : 'tickets');
  let source = tickets;
  if (role === 'citizen') source = query(tickets, where('citizenId','==',uid));
  if (role === 'field') source = query(tickets, where('assignedTeam','==',team));
  return onSnapshot(source, {includeMetadataChanges:true}, snapshot => {
    onConnection?.(!snapshot.metadata.fromCache);
    if (snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) return;
    const rows = snapshot.docs.map(d => {
      const data = d.data();
      return {
        ...data, id:d.id, refNumber:d.id, reporterAlias:'Citizen',
        title:data.title || data.category + ' issue',
        createdAt:data.createdAt?.toMillis(), updatedAt:data.updatedAt?.toMillis(),
      };
    });
    onData(rows.sort((a,b) => (b.updatedAt || 0) - (a.updatedAt || 0)));
  }, onError);
}

export function loadEvidence(path, storage = staffStorage) {
  return getBlob(ref(storage,path), 5*1024*1024);
}

async function upload(storage, id, kind, uid, data) {
  if (!data) return '';
  if (!/^data:image\/(png|webp|jpeg);base64,/.test(data) || data.length > 6990550)
    throw new Error('Choose a JPEG, PNG or WebP photo up to 5 MB.');
  const path = ['evidence', id, kind, uid, crypto.randomUUID()].join('/');
  await uploadString(ref(storage,path), data, 'data_url');
  return path;
}

// Commit the private record and its deliberately limited public summary together.
// Rules require the existing timeline to be preserved, rejecting stale edits.
export async function saveComplaint(item, previous, session) {
  const {id, category, ward, status, timeline, department, assignedTeam,
    priority, targetDate, title, description, workNote} = item;
  const {db = staffDb, storage = staffStorage} = session;
  const batch = writeBatch(db);
  const target = doc(db,'tickets',id);
  let created;
  const changes = {status, timeline, updatedAt:serverTimestamp()};
  if (!previous) {
    const location = locationFields(item);
    const beforePhoto = await upload(storage,id,'before',session.uid,item.beforePhoto);
    created = {...changes, title, description, category, ward, ...location,
      ...(item.address ? {address:item.address} : {}),
      department, assignedTeam:'', targetDate:'', priority:'Medium', citizenId:session.uid,
      beforePhoto, afterPhoto:'', workNote:'', createdAt:serverTimestamp()};
    batch.set(target,created);
  } else {
    if (status === 'Assigned') Object.assign(changes,{department, assignedTeam, priority, targetDate});
    if (status === 'Evidence Submitted') {
      changes.afterPhoto = await upload(storage,id,'after',session.uid,item.afterPhoto);
      changes.workNote = workNote;
    }
    batch.update(target, changes);
  }
  batch.set(doc(db,'tracker',id), {category,ward,status});
  await batch.commit();
  // Acknowledgement can arrive before the listener delivers server timestamps.
  if (created) {
    const now = Date.now();
    return {...created,id,refNumber:id,reporterAlias:'Citizen',createdAt:now,updatedAt:now};
  }
}
