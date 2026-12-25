import {addressText} from './address';
import AddressFields,{AddressBox} from './AddressFields';
import {searchScope} from './placeSearch';
import RoadNames from './RoadNames';
import PlaceSearch from './PlaceSearch';
import {lazy,Suspense,useEffect,useRef,useState} from 'react';
import {MapPin,LocateFixed} from 'lucide-react';
import {devicePoint,hasPin,manualPoint,validPoint,wardOnly,progressFor} from './location';
import {usePreferences} from './preferences';

const GeoMap=lazy(()=>import('./GeoMap'));
function MapView(props) {
  const {tr}=usePreferences();
  return <Suspense fallback={<p>{tr('Loading map…','మ్యాప్ లోడ్ అవుతోంది…','नक्शा लोड हो रहा है…')}</p>}><GeoMap {...props}/></Suspense>;
}

function Coordinates({point}) {
  const {tr}=usePreferences();
  if(!hasPin(point)) return <p>{tr('No map pin','పిన్ లేదు','पिन नहीं है')}</p>;
  return <p><strong>{point.lat.toFixed(6)}, {point.lng.toFixed(6)}</strong> · {point.locationSource==='gps'
    ? tr('Device accuracy','పరికర ఖచ్చితత్వం','डिवाइस की सटीकता')+' ±'+Math.ceil(point.accuracy)+' m'
    : point.label || tr('Manual pin','చేతితో పెట్టిన పిన్','मैन्युअल पिन')}</p>;
}

export function PrivateLocation({point}) {
  const {tr}=usePreferences();
  const [open,setOpen]=useState(false);
  return <section className="geo-box">
    <Coordinates point={point}/>
    {hasPin(point) && <>
      <div className="geo-row">
        <button type="button" onClick={()=>setOpen(!open)}>{open ? tr('Close') : tr('Show on OpenStreetMap','మ్యాప్‌లో చూడండి','नक्शे पर देखें')}</button>
        <a target="_blank" rel="noreferrer" href={'https://www.google.com/maps/dir/?api=1&destination='+point.lat+','+point.lng}>
          {tr('Directions in Google Maps','Google Maps లో దారి','Google Maps में रास्ता')} ↗
        </a>
      </div>
      {open && <MapView points={[point]}/>}
    </>}
  </section>;
}

export function LocationPicker({value,onChange,preview=false}) {
  const {tr}=usePreferences();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [focus,setFocus]=useState(0);
  const request=useRef(0);
  useEffect(()=>()=>{request.current++},[]);
  const pin=hasPin(value);
  function select(point) {
    request.current++;
    setBusy(false);
    setError('');
    // Keep the selected neighbourhood when the pin is adjusted by hand.
    const searchResult=Boolean(point.label);
    const near=point.referenceOnly ? value.near : searchScope(point) || (point.locationSource==='gps' || point.locationSource==='area' ? null : value.near);
    const address=value.address?.text!==undefined ? value.address : searchResult ? {street:point.street || '',door:point.door || ''} : value.address;
    onChange({...point,near,address,locating:false});
    setFocus(n=>n+1);
  }
  function locate() {
    const id=++request.current;
    setFocus(n=>n+1);
    setBusy(true);
    onChange({...value,locating:true});
    setError('');
    function fail(err) {
      if(id!==request.current) return;
      setBusy(false);
      onChange({...value,locating:false});
      setError(!window.isSecureContext ? tr('Location requires HTTPS or localhost. You can still search.','GPS కోసం HTTPS లేదా localhost అవసరం.','GPS के लिए HTTPS या localhost चाहिए।') :
        err?.code===1 ? tr('Location blocked. Open site settings in the address bar, set Location to Allow, then try again. You can still search.','బ్రౌజర్ సైట్ సెట్టింగ్‌లలో స్థానానికి అనుమతి ఇచ్చి మళ్లీ ప్రయత్నించండి.','ब्राउज़र की साइट सेटिंग में स्थान की अनुमति दें और दोबारा कोशिश करें।') :
        tr('Location unavailable. Retry or place a pin manually.','స్థానం అందుబాటులో లేదు. పిన్ పెట్టండి.','स्थान उपलब्ध नहीं है। पिन लगाएँ।'));
    }
    if(!navigator.geolocation || !window.isSecureContext) return fail();
    try {
      navigator.geolocation.getCurrentPosition(position=>{
        if (id!==request.current) return;
        try {select(devicePoint(position.coords))} catch {fail()}
      },fail,{enableHighAccuracy:true,timeout:15000,maximumAge:0});
    } catch {fail()}
  }
  return <section className="geo-box">
    <div className="geo-row">
      <h3><MapPin size={18}/>{tr('Issue location','సమస్య స్థానం','समस्या का स्थान')}</h3>
      <button className="locate-me" type="button" onClick={busy?()=>select(value):locate}><LocateFixed size={17}/>{busy ? tr('Cancel') : tr('Use my location','నా స్థానం వాడండి','मेरा स्थान इस्तेमाल करें')}</button>
    </div>
    <PlaceSearch key={focus} onPick={select} scope={value.near}
      onClearScope={()=>onChange({...value,near:null})}
      onLandmark={landmark=>onChange({...value,address:{text:[addressText(value).trim(),landmark].filter(Boolean).join(', ').slice(0,500)}})}/>
    <p>{tr('For GPS, choose Use my location and allow access in your browser. Search works without permission.','GPS కోసం నా స్థానం వాడండి ఎంచుకొని అనుమతించండి. శోధనకు అనుమతి అవసరం లేదు.','GPS के लिए मेरा स्थान इस्तेमाल करें चुनें और अनुमति दें। खोज के लिए अनुमति ज़रूरी नहीं है।')}</p>
    {busy && <p role="status">{tr('Locating…','స్థానం వెతుకుతోంది…','स्थान खोज रहे हैं…')}</p>}
    {error && <p role="alert">{error}</p>}
    {value.locationSource==='area' && <p role="status"><strong>{value.referenceOnly ? value.name+' · Esri' : value.label}</strong> · {value.referenceOnly ? tr('Possible match. Check the building and tap to place your own pin.','భవనాన్ని తనిఖీ చేసి పిన్ పెట్టండి.','भवन जाँचकर पिन लगाएँ।') : tr('Area selected. Zoom in and tap the exact issue location to set a pin.','ప్రాంతం ఎంచుకున్నారు. జూమ్ చేసి సమస్య ఉన్న చోట నొక్కండి.','क्षेत्र चुना गया। ज़ूम करके समस्या की सही जगह पर टैप करें।')}</p>}
    <MapView area={value.locationSource==='area'?value:null} points={pin?[value]:[]} onPick={select} focus={focus}/>
    <div role="status">{pin && <Coordinates point={value}/>}
      <p>{tr('Drag the map to move around. Drag the pin to change the issue location. Some lanes have no mapped name.','పిన్ సరిచేయడానికి మ్యాప్‌పై నొక్కండి. వార్డు విడిగా ఎంచుకోండి.','पिन ठीक करने के लिए नक्शे पर टैप करें। वार्ड अलग चुनें।')}</p>
    </div>
    {preview && <AddressBox value={value} onChange={onChange}/>}
    {pin && <AddressFields value={value} onChange={onChange}/>}
    {pin && <RoadNames key={value.lat+','+value.lng} point={value}/>}
    {pin && value.accuracy>100 && <strong>{tr('Wide accuracy radius. Zoom in and tap to refine the pin.','ఖచ్చితత్వం తక్కువ. పిన్ సరిచూడండి.','सटीकता कम है। पिन ठीक करें।')}</strong>}
    <div className="geo-row">
      <details>
        <summary>{tr('Enter coordinates','కోఆర్డినేట్లు నమోదు చేయండి','निर्देशांक दर्ज करें')}</summary>
        <ManualEntry onPick={select}/>
      </details>
      {pin && <button type="button" onClick={()=>select({...wardOnly,locationSource:''})}>{tr('Remove pin','పిన్ తీసేయండి','पिन हटाएँ')}</button>}
    </div>
    {!preview && pin && <label><input type="checkbox" required key={value.lat+','+value.lng}/> {tr('I checked that the pin marks the issue.','సమస్య స్థానాన్ని తనిఖీ చేశాను.','मैंने पिन का स्थान जाँच लिया है।')}</label>}

  </section>;
}

function ManualEntry({onPick}) {
  const [text,setText]=useState('');
  const [error,setError]=useState(false);
  const {tr}=usePreferences();
  function apply() {
    const parts=text.split(',').map(s=>s.trim());
    if(parts.length!==2 || parts.some(s=>!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)) || !validPoint(...parts.map(Number))) return setError(true);
    onPick(manualPoint(...parts.map(Number)));
    setText('');
    setError(false);
  }
  return <div className="geo-row">
    <input aria-label="Latitude, longitude" placeholder="Latitude, longitude" value={text}
      onChange={e=>setText(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();apply()}}}/>
    <button type="button" onClick={apply}>{tr('Set pin','పిన్ పెట్టండి','पिन लगाएँ')}</button>
    {error && <p role="alert">Latitude −90…90, longitude −180…180</p>}
  </div>;
}

export function TrackingSteps({status,t}) {
  const step=progressFor(status);
  const {tr}=usePreferences();
  if(step<0) return null;
  const stages=['Pending','Assigned','In Progress','Evidence Submitted','Awaiting Confirmation','Verified & Closed'];
  return <div className="track-flow">
    <p>{tr('Current stage','ప్రస్తుత దశ','वर्तमान चरण')} · {step+1} / 6</p>
    <ol>{stages.map((name,i)=><li key={name} aria-current={i===step?'step':undefined}>
      {i+1}. {t.statuses[i===step?status:name]}</li>)}</ol>
  </div>;
}

export function IssueMap({loading,complaints,wards,t,onSelectComplaint,publicView=false,initialCategory='ALL',initialWard=''}) {
  const {tr}=usePreferences();
  const [category,setCategory]=useState(initialCategory==='ALL'?'':initialCategory);
  const [status,setStatus]=useState('');
  const [ward,setWard]=useState(initialWard);
  const [search,setSearch]=useState('');
  const [limit,setLimit]=useState(10);
  const matches=complaints.filter(c=>(!category || category===c.category) && (!status || status===c.status) &&
    c.refNumber.toLowerCase().includes(search.trim().toLowerCase()));
  const rows=matches.filter(c=>!ward || c.ward===ward);
  const points=publicView?[]:rows.filter(hasPin);
  function reset() {setCategory('');setStatus('');setWard('');setSearch('');setLimit(10)}
  if (loading) return <p role="status">{tr('Loading reports…','నివేదికలు లోడ్ అవుతున్నాయి…','रिपोर्ट लोड हो रही हैं…')}</p>;
  return <section className="geo-box issue-map">
    <div className="geo-row">
      <h3><MapPin size={18}/>{tr('Issue map','సమస్యల మ్యాప్','शिकायत मानचित्र')}</h3>
      <button onClick={reset}>{tr('Reset filters','ఫిల్టర్లు తొలగించు','फ़िल्टर हटाएँ')}</button>
    </div>
    <div className="report-fields">
      <input type="search" aria-label={tr('Reference','సూచన సంఖ్య','संदर्भ')} placeholder="CS-…" value={search} onChange={e=>setSearch(e.target.value)}/>
      <select aria-label={tr('All Categories')} value={category} onChange={e=>setCategory(e.target.value)}>
        <option value="">{tr('All Categories')}</option>
        {Object.entries(t.categories).map(([key,name])=><option key={key} value={key}>{name}</option>)}
      </select>
      <select aria-label={tr('Status')} value={status} onChange={e=>setStatus(e.target.value)}>
        <option value="">{tr('All Statuses')}</option>
        {Object.entries(t.statuses).map(([key,name])=><option key={key} value={key}>{name}</option>)}
      </select>
      <select aria-label={tr('All Wards')} value={ward} onChange={e=>setWard(e.target.value)}>
        <option value="">{tr('All Wards')}</option>
        <option value="Unassigned">{tr('Unassigned')}</option>
        {wards.map(w=><option key={w.id}>{w.name}</option>)}
      </select>
    </div>
    {publicView ? <>
      <p>{tr('Ward diagram · not to scale. Select a ward to see reports. Exact pins stay private.','వార్డు చిత్రం · కొలతకు కాదు. వార్డు ఎంచుకోండి. పిన్ గోప్యం.','वार्ड आरेख · पैमाने पर नहीं है। वार्ड चुनें। पिन निजी हैं।')}</p>
      <div className="ward-diagram">
        {wards.map(w=><button key={w.id} style={{left:w.centerX+'%',top:w.centerY+'%'}} title={w.name}
          aria-pressed={ward===w.name} aria-label={w.name} onClick={()=>setWard(ward===w.name?'':w.name)}>
          {w.id} · {matches.filter(c=>c.ward===w.name).length}
        </button>)}
      </div>
    </> : <>
      {points.length>0 && <MapView points={points} onSelect={onSelectComplaint}/>}
      <p>{tr('No map pin','పిన్ లేదు','पिन नहीं है')} · {rows.length-points.length}</p>
    </>}
    <strong role="status">{tr('Matching reports','సరిపోలిన నివేదికలు','मिलती रिपोर्टें')} · {rows.length}</strong>
    <div className="issue-list">{rows.slice(0,limit).map(row=>
      <button key={row.id} onClick={()=>onSelectComplaint(row)}>
        <strong>{row.refNumber}</strong>
        <span>{t.categories[row.category]} · {row.ward}</span>
        <b>{t.statuses[row.status] || row.status}</b>
      </button>)}</div>
    {rows.length>limit && <button onClick={()=>setLimit(limit+10)}>{tr('Show more','మరిన్ని','और देखें')}</button>}
  </section>;
}
