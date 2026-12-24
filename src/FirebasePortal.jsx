import {useEffect, useState} from 'react';
import {onIdTokenChanged, signInAnonymously, signInWithEmailAndPassword, signOut} from 'firebase/auth';
import CitySeva from './CitySeva';
import {auth, emulator, guest} from './firebase';
import {reference, saveComplaint, subscribeToComplaints, loadEvidence} from './services/complaintsLive';

const publicView = {role:'public'};
const guestPhoto = path => loadEvidence(path, guest.storage);

function StaffLogin({close, denied}) {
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
        'Sign-in failed. Check your staff email and password.');
    } finally { setBusy(false); }
  }
  return <div className="fixed inset-0 z-[100] grid place-items-center bg-black/50 p-4">
    <form role="dialog" aria-label="Staff sign in" onSubmit={submit} className="w-full max-w-sm rounded-3xl bg-white p-7 shadow-xl text-[#283F24] space-y-4">
      <div className="flex justify-between text-sm font-bold"><span>CitySeva · Staff access</span>
        <button type="button" disabled={busy} onClick={close}>Close</button></div>
      <h2 className="text-2xl font-extrabold">Staff sign in</h2>
      <p className="text-sm">For administrators and municipal staff only. Residents can report and track issues without signing in.</p>
      <label className="block text-sm">Staff email<input autoComplete="email" required type="email" name="email" className="mt-1 w-full rounded-xl border p-3"/></label>
      <label className="block text-sm">Password<input required type="password" name="password"
        autoComplete="current-password" className="mt-1 w-full rounded-xl border p-3"/></label>
      {(error || denied) && <p role="alert" className="text-sm text-red-800">{error || 'This account does not have staff access.'}</p>}
      <button disabled={busy} className="w-full rounded-xl bg-[#FFBF00] p-3 font-bold">{busy ? 'Please wait…' : 'Sign in'}</button>
    </form>
  </div>;
}

function Dashboard({session,login,home,openResident}) {
  const [rows,setRows] = useState(null);
  const [error,setError] = useState('');
  useEffect(() => subscribeToComplaints(session,setRows,err=>setError(err.code)),[session]);
  const access = {...session, rows, reference, saveComplaint,
    loadEvidence:session.role === 'citizen' ? guestPhoto : loadEvidence,
    label:emulator ? 'Firebase · Local emulator' : 'No account required',
    login, home, openResident, logout:()=>signOut(auth)};
  if (error) return <div className="p-8" role="alert">Could not load complaints ({error}). <button onClick={session.email ? access.logout : home}>Return home</button></div>;
  return rows ? <CitySeva live={access}/> : <p className="p-8">Connecting to Firebase…</p>;
}

export default function FirebasePortal() {
  const [staff,setStaff] = useState(null);
  const [resident,setResident] = useState(null);
  const [dialog,setDialog] = useState('');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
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

  async function openResident(tab) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await guest.auth.authStateReady();
      const user = guest.auth.currentUser || (await signInAnonymously(guest.auth)).user;
      if (!user.isAnonymous) throw new Error('Invalid guest session');
      setResident({role:'citizen',uid:user.uid,db:guest.db,storage:guest.storage,tab});
      window.scrollTo(0,0);
    } catch {
      setError('Unable to open reporting. Please retry or check that anonymous access is enabled.');
    } finally {setBusy(false);}
  }
  if (!staff) return <p>Loading CitySeva…</p>;
  const session = staff.role === 'public' ? resident || publicView : staff;
  function home() {setResident(null); setError(''); window.scrollTo(0,0);}
  return <>
    {emulator && <p className="bg-[#FFF78D] p-1 text-center text-xs font-bold">Local Firebase test · Use fictional data only</p>}
    <Dashboard key={session.uid || 'public'} session={session} login={()=>setDialog('login')} home={home} openResident={openResident}/>
    {busy && <div role="status" className="fixed inset-0 z-[90] grid place-items-center bg-white/80">Opening reports…</div>}
    {error && <div className="fixed inset-x-4 bottom-8 z-[90] rounded-xl bg-white p-4 shadow-xl" role="alert">{error} <button onClick={()=>setError('')}>Dismiss</button></div>}
    {dialog && <StaffLogin close={()=>setDialog('')} denied={dialog==='denied'}/>}
  </>;
}
