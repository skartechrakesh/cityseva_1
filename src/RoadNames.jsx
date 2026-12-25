import {useEffect,useRef,useState} from 'react';
import {usePreferences} from './preferences';
import {lookupRoads} from './nearbyRoads';

export default function RoadNames({point}) {
  const {tr}=usePreferences();
  const [names,setNames]=useState(null);
  const [state,setState]=useState('idle');
  const active=useRef();
  useEffect(()=>()=>active.current?.abort(),[]);
  async function lookup() {
    const controller=new AbortController();
    active.current=controller;
    const timeout=setTimeout(()=>controller.abort(),10000);
    setState('loading');
    try {
      setNames(await lookupRoads(point.lat,point.lng,controller.signal));
      setState('ready');
    } catch {setState('error')}
    finally {clearTimeout(timeout)}
  }
  return <div className="road-lookup">
    <button type="button" onClick={lookup} disabled={state==='loading'}>
      {tr('Find nearby street names','దగ్గరలోని వీధులను వెతకండి','आसपास की सड़कें खोजें')}
    </button>
    <p role="status">
      {state==='idle' && tr('Uses an approximate location with Photon.','Photon సుమారు స్థానాన్ని ఉపయోగిస్తుంది.','Photon को अनुमानित स्थान मिलता है।')}
      {state==='loading' && tr('Searching…','వెతుకుతోంది…','खोज रहे हैं…')}
      {state==='error' && tr('Street lookup unavailable. Try again.','మళ్లీ ప్రయత్నించండి.','फिर से कोशिश करें।')}
      {state==='ready' && (names.length ? <>{tr('Nearby roads within 2 km','2 కి.మీ. లోపు రోడ్లు','2 किमी के भीतर सड़कें')} · <strong>{names.join(' · ')}</strong></> :
        tr('No named roads found nearby. Add a landmark in the description.','వివరణలో దగ్గరి గుర్తు రాయండి.','विवरण में पास का लैंडमार्क लिखें।'))}
    </p>
  </div>;
}
