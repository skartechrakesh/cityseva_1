import {useEffect,useRef,useState} from 'react';
import {Search,MapPin} from 'lucide-react';
import {usePreferences} from './preferences';
import {findPlaces} from './placeSearch';

export default function PlaceSearch({onPick,scope,onClearScope,onLandmark}) {
  const {tr}=usePreferences();
  const [query,setQuery]=useState('');
  const [results,setResults]=useState([]);
  const [status,setStatus]=useState('');
  const active=useRef(null);
  useEffect(()=>()=>active.current?.abort(),[]);
  function reset(text) {
    active.current?.abort();
    active.current=null;
    setResults([]);
    setStatus('');
    setQuery(text);
  }
  async function search() {
    if(active.current) return;
    if(query.trim().length<2) return setStatus('short');
    const controller=new AbortController();
    active.current=controller;
    const timeout=setTimeout(()=>controller.abort(),12000);
    setStatus('loading');
    setResults([]);
    try {
      const places=await findPlaces(query,controller.signal,scope);
      if(active.current!==controller) return;
      setResults(places);
      setStatus(!places.length?'empty':places[0].source?'possible':places[0].partial?'partial':'choose');
    } catch {
      if(active.current===controller) setStatus('failed');
    } finally {
      clearTimeout(timeout);
      if(active.current===controller) active.current=null;
    }
  }
  const label=tr('Search for a place, street or landmark','ప్రాంతం, వీధి లేదా గుర్తు వెతకండి','जगह, सड़क या लैंडमार्क खोजें');
  const messages={
    short:tr('Enter at least two characters.','రెండు అక్షరాలు నమోదు చేయండి.','कम से कम दो अक्षर दर्ज करें।'),
    loading:tr('Searching…','వెతుకుతోంది…','खोज रहे हैं…'),
    possible:tr('Possible nearby matches. Check the name and building before placing your pin.','భవనాన్ని తనిఖీ చేసి పిన్ పెట్టండి.','भवन जाँचकर पिन लगाएँ।'),
    partial:tr('Only the wider area matched. Try a nearby landmark or zoom in to choose the exact spot.','పెద్ద ప్రాంతం మాత్రమే కనుగొనబడింది. సమీప గుర్తు వెతకండి.','केवल बड़ा क्षेत्र मिला। पास का लैंडमार्क खोजें।'),
    choose:tr('Choose a result to see it on the map.','పిన్ కోసం ఒక ఫలితాన్ని ఎంచుకోండి.','पिन लगाने के लिए परिणाम चुनें।'),
    empty:tr('No matches. Include the city or a nearby landmark.','నగరం లేదా దగ్గరి గుర్తు చేర్చండి.','शहर या पास के लैंडमार्क का नाम जोड़ें।'),
    failed:tr('Search unavailable. Retry, use your location or tap the map.','శోధన అందుబాటులో లేదు. GPS లేదా మ్యాప్ వాడండి.','खोज उपलब्ध नहीं है। GPS या नक्शा इस्तेमाल करें।')
  };
  return <div role="search" aria-label={label} className="place-search">
    {scope && <section className="search-area">
      <strong>{tr('Near','దగ్గర','पास')} · {scope.name}</strong>
      <button type="button" onClick={()=>{reset(query);onClearScope()}}>{tr('Search everywhere','అన్నిచోట్ల వెతకండి','हर जगह खोजें')}</button>
    </section>}
    <div>
      <input type="search"  value={query} aria-label={label} placeholder={label} maxLength={200}
        enterKeyHint="search" autoComplete="off" onChange={e=>reset(e.target.value)}
        onKeyDown={e=>{
          if(e.key==='Enter' && !e.nativeEvent.isComposing) {e.preventDefault();search()}
          if(e.key==='Escape') reset('');
        }}/>
      <button type="button" disabled={status==='loading'} onClick={search}><Search size={17}/>{tr('Search','వెతకండి','खोजें')}</button>
    </div>
    <p role="status">{scope && status==='empty' ? tr('No verified pin nearby. Check the landmark on the map or use it as a location note.','సమీపంలో పిన్ కనుగొనలేదు. మ్యాప్‌లో స్థానం ఎంచుకోండి.','पास में पिन नहीं मिला। नक्शे पर स्थान चुनें।') : messages[status]}</p>
    {scope && (status==='empty'||status==='failed') && <section className="search-area">
      <a target="_blank" rel="noreferrer" href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query+', '+scope.name)}>{tr('Check Google Maps','Google Maps చూడండి','Google Maps देखें')} ↗</a>
      <button type="button" onClick={()=>{onLandmark(query.trim());reset('')}}>{tr('Add to address','గుర్తుగా వాడండి','लैंडमार्क बनाएँ')}</button>
    </section>}
    {!!results.length && <ul>{results.map(place=><li key={place.lat+','+place.lng}>
      <button type="button" onClick={()=>{reset('');onPick(place)}}><MapPin size={16}/>{place.source?place.name+' · '+place.source:place.label}{place.distance!=null && ' · '+place.distance.toFixed(1)+' km'}</button>
    </li>)}</ul>}
    {scope && <small>{tr('School searches also check the selected area with Esri. Distances are from the area centre.','పాఠశాల శోధన కోసం Esri ఉపయోగించబడుతుంది.','स्कूल खोज के लिए Esri का भी उपयोग होता है।')}</small>}
    <small>{tr('Search text goes to Photon · OpenStreetMap','శోధన వివరాలు Photonకు వెళతాయి · OpenStreetMap','खोज का पाठ Photon को भेजा जाता है · OpenStreetMap')}</small>
  </div>;
}
