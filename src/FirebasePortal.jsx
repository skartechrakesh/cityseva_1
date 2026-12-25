import Overlay from './Overlay';
import {usePreferences} from './preferences';
import {useEffect, useState} from 'react';
import {onIdTokenChanged, signInAnonymously, signInWithEmailAndPassword, signOut} from 'firebase/auth';
import CitySeva from './CitySeva';
import {auth, emulator, guest} from './firebase';
import {reference, saveComplaint, subscribeToComplaints, loadEvidence} from './services/complaintsLive';

const publicView = {role:'public'};
const residentView = {role:'citizen',db:guest.db,storage:guest.storage};
const guestPhoto = path => loadEvidence(path, guest.storage);

function StaffLogin({close, denied}) {
  const {tr}=usePreferences();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, fields.get('email').trim(), fields.get('password'));
      // The token observer checks the assigned role before showing a dashboard.
    } catch (err) {
      setError(err.code === 'auth/network-request-failed' ? 'Cannot reach Firebase Authentication.' :
        tr('Sign-in failed. Check your staff email and password.'));
    } finally { setBusy(false); }
  }
  return <Overlay name={tr('Staff sign in')} close={()=>{if (!busy) close()}} className="fixed inset-0 z-[100] grid place-items-center bg-black/50 p-4">
    <form onSubmit={submit} className="w-full max-w-sm rounded-3xl bg-white p-7 shadow-xl text-[color:var(--ink)] space-y-4">
      <div className="flex justify-between text-sm font-bold"><span>CitySeva · {tr('Staff access')}</span>
        <button type="button" disabled={busy} onClick={close}>{tr('Close')}</button></div>
      <h2 className="text-2xl font-extrabold">{tr('Staff sign in')}</h2>
      <p className="text-sm">{tr('For administrators and municipal staff only. Residents can report and track issues without signing in.')}</p>
      <label className="block text-sm">{tr('Staff email')}<input autoComplete="email" required type="email" name="email" className="mt-1 w-full rounded-xl border p-3"/></label>
      <label className="block text-sm">{tr('Password')}<input required type="password" name="password"
        autoComplete="current-password" className="mt-1 w-full rounded-xl border p-3"/></label>
      {(error || denied) && <p role="alert" className="text-sm text-red-800">{error || tr('This account does not have staff access.')}</p>}
      <button disabled={busy} className="w-full rounded-xl bg-[#196040] text-white p-3 font-bold">{busy ? tr('Please wait…') : tr('Sign in')}</button>
    </form>
  </Overlay>;
}

let guestRequest;
async function residentIdentity() {
  await guest.auth.authStateReady();
  let user=guest.auth.currentUser;
  if (user && !user.isAnonymous) throw new Error('Invalid guest session');
  if (user && emulator) {
    // Emulator restarts can clear its accounts while Chrome keeps the old session.
    try { await user.reload() }
    catch (err) {
      if (!['auth/user-not-found','auth/user-token-expired','auth/invalid-user-token','auth/invalid-refresh-token'].includes(err.code)) throw err;
      await signOut(guest.auth);
      user=null;
    }
  }
  return user || (await signInAnonymously(guest.auth)).user;
}

function useReports(session) {
  const [rows,setRows] = useState(null);
  const [uid,setUid] = useState(session?.uid);
  const [connection,setConnection]=useState('starting');
  const [attempt,setAttempt]=useState(0);
  const citizen=session?.role==='citizen';
  useEffect(()=>{
    if (!session) return;
    let stopped=false;
    let unsubscribe;
    const timer=setTimeout(()=>setConnection('slow'),8000);
    function fail(err) {
      if(emulator) console.warn('Local reporting connection failed',err?.code || err?.name);
      clearTimeout(timer);
      if(!stopped) setConnection('failed');
    }
    async function start() {
      let source=session;
      if(citizen) {
        guestRequest ??= residentIdentity().finally(()=>{guestRequest=undefined});
        const user=await guestRequest;
        if(stopped) return;
        source={...session,uid:user.uid};
        setUid(user.uid);
      }
      unsubscribe=subscribeToComplaints(source, data=>{
        if(stopped) return;
        clearTimeout(timer);
        setRows(data);
        setConnection('ready');
      },fail,online=>{
        if(!stopped && !online) setConnection(current=>current==='ready'?'slow':current);
      });
    }
    start().catch(fail);
    return ()=>{stopped=true;clearTimeout(timer);unsubscribe?.()};
  },[session,citizen,attempt]);
  return {rows,setRows,uid,connection,retry(){
    setConnection('starting');
    setAttempt(n=>n+1);
  }};
}

function Dashboard({staff,session,login,home,openResident,guestStarted}) {
  const {tr}=usePreferences();
  // Navigation changes the visible view, not the underlying Firebase queries.
  const primary=useReports(staff);
  const resident=useReports(guestStarted ? residentView : null);
  const citizen=session.role==='citizen';
  const {rows,setRows,uid,connection,retry}=citizen ? resident : primary;
  const ready=connection==='ready';
  const access = {...session,uid,rows:rows || [],loaded:rows !== null,ready,reference,
    async saveComplaint(item,previous,source) {
      const saved=await saveComplaint(item,previous,source);
      if (citizen && saved && saved.citizenId===uid) {
        setRows(current=>current?.some(row=>row.id===saved.id) ? current : [saved,...(current || [])]);
      }
    },
    loadEvidence:citizen ? guestPhoto : loadEvidence,
    label:emulator ? 'Firebase · Local emulator' : 'No account required',
    login, home, openResident, logout:()=>signOut(auth)};
  return <>
    {!ready && (connection!=='starting' || session.email) && <div role="status" className="test-note connection-note">
      {connection==='starting' ? tr('Connecting to Firebase…') :
        citizen ? tr('Reports are offline. You can fill out the form and retry before submitting.','ఫారమ్ పూరించి సమర్పించే ముందు మళ్లీ ప్రయత్నించండి.','फ़ॉर्म भरें और भेजने से पहले दोबारा कनेक्ट करें।') :
        tr('Live updates unavailable. Data may be incomplete.','సమాచారం అసంపూర్ణంగా ఉండవచ్చు.','जानकारी अधूरी हो सकती है।')}
      {connection!=='starting' && <button onClick={retry}>{tr('Retry','మళ్లీ ప్రయత్నించండి','पुनः प्रयास करें')}</button>}
      {session.email && <button onClick={access.logout}>{tr('Sign out')}</button>}
    </div>}
    {(rows || !session.email) && <CitySeva key={session.role} live={access}/>}
  </>;
}

export default function FirebasePortal() {
  const {tr}=usePreferences();
  const [staff,setStaff] = useState(null);
  const [guestStarted,setGuestStarted]=useState(false);
  const [resident,setResident] = useState(null);
  const [dialog,setDialog] = useState('');
  useEffect(()=>{
    let version = 0;
    const stop = onIdTokenChanged(auth, async user=>{
      const current = ++version;
      if (!user) return setStaff(publicView);
      try {
        const {claims} = await user.getIdTokenResult();
        if (current !== version) return;
        const {role,team} = claims;
        if (user.isAnonymous || !['authority','field','admin'].includes(role) || (role === 'field' && !team))
          throw new Error('No staff role');
        setGuestStarted(false);
        setResident(null);
        setDialog('');
        setStaff({uid:user.uid,email:user.email,role,team});
      } catch {
        if (current !== version) return;
        setStaff(publicView);
        setDialog(value=>value ? 'denied' : '');
        await signOut(auth);
      }
    });
    return ()=>{version++;stop()};
  },[]);

  function openResident(tab,draft,referenceId) {
    setGuestStarted(true);
    setResident({...residentView,tab,draft,referenceId});
    window.scrollTo(0,0);
  }
  if (!staff) return <p>{tr('Loading CitySeva…')}</p>;
  const session = staff.role === 'public' ? resident || publicView : staff;
  function home(tab='home') {setResident(tab==='map' ? {...publicView,tab} : null); window.scrollTo(0,0);}
  return <>
    {emulator && <p className="test-note">{tr('Local test environment · Use fictional data only')}</p>}
    <Dashboard key={JSON.stringify([staff.uid,staff.role,staff.team])} staff={staff} guestStarted={guestStarted && staff.role==='public'} session={session} login={()=>setDialog('login')} home={home} openResident={openResident}/>
    {dialog && <StaffLogin close={()=>setDialog('')} denied={dialog==='denied'}/>}
  </>;
}
