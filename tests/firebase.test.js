import {it,expect} from 'vitest';
import {signInAnonymously,createUserWithEmailAndPassword,signOut,signInWithEmailAndPassword} from 'firebase/auth';
import {doc,getDoc,getDocs,collection,updateDoc,setDoc} from 'firebase/firestore';
import {getBytes,ref} from 'firebase/storage';
import {auth,db,storage,emulator,guest} from '../src/firebase';
import {reference,saveComplaint,subscribeToComplaints} from '../src/services/complaintsLive';

const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFAAH/VscvDQAAAABJRU5ErkJggg==';
const password = crypto.randomUUID();
async function account(role,team) {
  const email = crypto.randomUUID()+'@example.test';
  const {user} = await createUserWithEmailAndPassword(auth,email,password);
  if (role !== 'citizen') {
    const result = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/demo-cityseva/accounts:update',{
      method:'POST', headers:{Authorization:'Bearer owner','Content-Type':'application/json'},
      body:JSON.stringify({localId:user.uid,customAttributes:JSON.stringify({role,team})})
    });
    if (!result.ok) throw new Error(await result.text());
    await user.getIdToken(true);
  }
  return {uid:user.uid,role,team,email};
}
function list(session) {
  return new Promise((resolve,reject)=>{
    const stop = subscribeToComplaints(session, rows=>{stop();resolve(rows)},reject);
  });
}

it.skipIf(!emulator)('protects complaints and photos throughout assignment, rework and closure',async()=>{
  expect(auth.app.options.projectId).toBe('demo-cityseva');
  const id = reference();
  const ticket = doc(db,'tickets',id);
  const summary = doc(db,'tracker',id);
  const {user} = await signInAnonymously(guest.auth);
  const owner = {uid:user.uid, role:'citizen', db:guest.db, storage:guest.storage};
  const ownTicket = doc(guest.db,'tickets',id);
  const category='Roads', ward='Ward 12 - Main Road';
  const item = {id,category,ward,title:'Test road',description:'Test only',lat:45,lng:50,
    department:'Roads',beforePhoto:image,status:'Pending',
    timeline:[{status:'Pending',note:'Reported',actor:'Citizen',time:Date.now()}]};
  await saveComplaint(item,null,owner);
  const current = async(session=owner)=>({...(await getDoc(session===owner ? ownTicket : ticket)).data(),id});
  const before = ref(guest.storage,(await current()).beforePhoto);
  const read = file=>getBytes(file).then(bytes=>bytes.byteLength);
  expect(await read(before)).toBeGreaterThan(0);
  expect((await list(owner)).some(c=>c.id===id)).toBe(true);
  await expect(updateDoc(ownTicket,{status:'Assigned'})).rejects.toMatchObject({code:'permission-denied'});
  await expect(setDoc(doc(guest.db,'tracker',id),{category,ward,status:'Pending',description:'private'})).rejects.toMatchObject({code:'permission-denied'});
  await signOut(auth);
  expect((await getDoc(summary)).data()).toEqual({category,ward,status:'Pending'});
  await expect(getDoc(ticket)).rejects.toMatchObject({code:'permission-denied'});
  const denied = await account('citizen');
  await expect(saveComplaint({...item,id:reference(),beforePhoto:''},null,denied)).rejects.toMatchObject({code:'permission-denied'});
  await expect(getDoc(ticket)).rejects.toMatchObject({code:'permission-denied'});
  await signOut(auth);
  const other=await signInAnonymously(auth);
  const stranger={uid:other.user.uid,role:'citizen'};
  expect(await list(stranger)).toHaveLength(0);
  await expect(read(ref(storage,before.fullPath))).rejects.toMatchObject({code:'storage/unauthorized'});
  await expect(getDocs(collection(db,'tickets'))).rejects.toMatchObject({code:'permission-denied'});
  const officer=await account('authority');
  const team='Road Crew Alpha';
  async function transition(user,status,actor,patch={}) {
    const data=await current(user);
    const timeline=[...data.timeline,{status,actor,note:'Test',time:Date.now()}];
    await saveComplaint({...data,...patch,timeline,status},data,user);
    expect((await getDoc(summary)).data().status).toBe(status);
  }
  const assign=()=>transition(officer,'Assigned','Authority Officer',{assignedTeam:team,priority:'High',targetDate:'2027-01-15'});
  const observed = new Promise((resolve,reject)=>{
    const stop=subscribeToComplaints({role:'public'}, rows=>{
      if (rows.find(c=>c.id===id)?.status === 'Assigned') {
        stop();
        resolve();
      }
    },reject);
  });
  await assign();
  await observed;
  const wrong=await account('field','Other Crew');
  await expect(getDoc(ticket)).rejects.toMatchObject({code:'permission-denied'});
  expect(await list(wrong)).toHaveLength(0);
  const worker=await account('field',team);
  expect((await list(worker)).some(c=>c.id===id)).toBe(true);
  const login=user=>signInWithEmailAndPassword(auth,user.email,password);
  const start=()=>transition(worker,'In Progress','Field Worker');
  const proof=()=>transition(worker,'Evidence Submitted','Field Worker',{afterPhoto:image,workNote:'Repaired'});
  const approve=()=>transition(officer,'Awaiting Confirmation','Authority Officer');
  await start();
  await expect(transition(worker,'Awaiting Confirmation','Field Worker')).rejects.toMatchObject({code:'permission-denied'});
  await proof();
  await login(officer);
  await transition(officer,'In Progress','Authority Officer');
  await login(worker);
  await proof();
  await login(officer);
  await approve();
  await signOut(auth);
  await transition(owner,'Reopened','Citizen');
  await login(officer);
  await assign();
  await login(worker);
  await start();
  await proof();
  await login(officer);
  await approve();
  await signOut(auth);
  expect(await read(ref(guest.storage,(await current()).afterPhoto))).toBeGreaterThan(0);
  await transition(owner,'Verified & Closed','Citizen');
  const admin=await account('admin');
  expect((await list(admin)).find(c=>c.id===id).status).toBe('Verified & Closed');
  await signOut(auth);
},60000);
