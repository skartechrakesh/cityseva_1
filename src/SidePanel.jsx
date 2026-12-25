import {useState} from 'react';
import {Bell, ChevronDown, CirclePlus, ClipboardList, Globe2, House, LogIn, Map, Menu, MessageCircle, Moon, ShieldCheck, Sun, X} from 'lucide-react';
import Overlay from './Overlay';
import {usePreferences} from './preferences';

export function SidePanel({t, current, navigate, login, demoRole, switchRole, assist, notify, unread, resident}) {
  const [open,setOpen] = useState(false);
  const {tr,lang,dark,toggle,setLang} = usePreferences();
  const menu = tr('Menu','మెనూ','मेन्यू');
  const theme = dark ? tr('Light mode','లైట్ మోడ్','लाइट मोड') : tr('Dark mode','డార్క్ మోడ్','डार्क मोड');
  const choices = [
    ['home',House,t.home], ['report',CirclePlus,t.report], ['map',Map,t.map],
    ['complaints',ClipboardList,t.myIssues], ['profile',ShieldCheck,tr('Privacy')]
  ];
  function go(key) {
    setOpen(false);
    navigate(key);
  }
  const brand = <button className="brand" onClick={()=>go('home')} aria-label="CitySeva">
    <img src="/favicon.svg" alt=""/><span>City<b>Seva</b></span>
  </button>;
  function panel(drawer) {
    return <div className="side-panel">
      <div className="panel-top">{brand}
        {drawer && <button className="icon-btn" onClick={()=>setOpen(false)} aria-label={tr('Close')}><X/></button>}
      </div>
      <nav aria-label={menu}>
        {choices.map(([key,Icon,label])=><button key={key} onClick={()=>go(key)}
          aria-current={key===current?'page':undefined}>
          <Icon size={21} strokeWidth={1.85}/><span>{label}</span>
        </button>)}
      </nav>
      <div className="panel-foot">
        <button onClick={()=>{setOpen(false);assist()}}><MessageCircle size={21}/><span>{tr('Ask CitySeva','సిటీ సేవను అడగండి','सिटीसेवा से पूछें')}</span></button>
      </div>
    </div>;
  }
  return <>
    <a className="skip" href="#content">{tr('Skip to content','విషయానికి వెళ్లండి','मुख्य सामग्री पर जाएँ')}</a>
    <div className="panel-fixed">{panel(false)}</div>
    {open && <Overlay className="panel-overlay" name={menu} close={()=>setOpen(false)}>
      <button className="panel-shade" tabIndex={-1} aria-label={tr('Close')} onClick={()=>setOpen(false)}/>
      {panel(true)}
    </Overlay>}
    <header className="site-header visitor-header">
      <div className="wrap bar">
        <button className="icon-btn panel-toggle" aria-label={menu} aria-haspopup="dialog" aria-expanded={open} onClick={()=>setOpen(true)}><Menu/></button>
        {brand}
        <span className="page-title">{choices.find(([key])=>key===current)?.[2]}</span>
        <div className="tools">
          <label className="language"><Globe2 size={17}/><select aria-label="Language / భాష / भाषा" value={lang} onChange={e=>setLang(e.target.value)}>
            <option value="en">English</option><option value="te">తెలుగు</option><option value="hi">हिन्दी</option>
          </select><ChevronDown size={14}/></label>
          <button className="icon-btn" onClick={toggle} aria-label={theme} title={theme}>{dark?<Sun/>:<Moon/>}</button>
          {resident && <button className="icon-btn" onClick={notify} aria-label={t.notifications}><Bell/>{unread>0 && <sup>{unread}</sup>}</button>}
          {login ? <button className="staff-btn" onClick={login}><LogIn/>{tr('Staff sign in')}</button> :
            <select aria-label="Demo role" value={demoRole} onChange={e=>switchRole(e.target.value)}>
              {Object.entries(t.roles).map(([key,label])=><option key={key} value={key}>{label}</option>)}
            </select>}
        </div>
      </div>
    </header>
  </>;
}

export function PrivacyPage(){
  const {tr}=usePreferences();
  return <main className="wrap privacy-page">
    <ShieldCheck size={36}/><h1>{tr('Privacy')}</h1>
    <h2>{tr('Public information','బహిరంగ సమాచారం','सार्वजनिक जानकारी')}</h2>
    <p>{tr('The public map and tracker show the reference number, category, ward and status. Your description and photos are private.','మ్యాప్‌లో మరియు ట్రాకర్‌లో ఫిర్యాదు సంఖ్య, వర్గం, వార్డు, స్థితి మాత్రమే కనిపిస్తాయి. మీ వివరణ, ఫోటోలు గోప్యంగా ఉంటాయి.','नक्शे और ट्रैकर पर शिकायत संख्या, श्रेणी, वार्ड और स्थिति दिखती है। विवरण और तस्वीरें निजी रहती हैं।')}</p>
    <h2>{tr('Issue location','సమస్య స్థానం','समस्या का स्थान')}</h2>
    <p>{tr('GPS is requested once per tap. A submitted pin is visible to the reporting browser and authorized staff. Photon receives place searches and rounded coordinates for nearby street or address lookups. School searches also send the selected area to Esri. OpenStreetMap and Esri supply map tiles for the visible area. Opening directions shares the destination with Google Maps.','GPS ఒక్కసారి వాడబడుతుంది. పిన్ మీ బ్రౌజర్‌కు, అధికారులకు మాత్రమే కనిపిస్తుంది. మ్యాప్ ప్రాంతం OpenStreetMapకు, దారి కోరితే గమ్యం Google Mapsకు పంపబడుతుంది.','GPS हर अनुरोध पर एक बार इस्तेमाल होता है। पिन आपके ब्राउज़र और अधिकृत कर्मचारियों को दिखता है। OpenStreetMap को क्षेत्र और दिशा माँगने पर Google Maps को गंतव्य मिलता है।')}</p>
    <h2>{tr('My issues on this browser','ఈ బ్రౌజర్‌లో నా సమస్యలు','इस ब्राउज़र पर मेरी समस्याएँ')}</h2>
    <p>{tr('Keep your reference number to track the status anywhere. Private details, photos and resolution actions are available only in the browser used to report the issue. Clearing site data removes that access.')}</p>
    <p>{tr('Anyone using this browser profile can see your reports. Authorized municipal staff can also review them.','ఈ బ్రౌజర్ ప్రొఫైల్ వాడేవారికి మీ ఫిర్యాదులు కనిపిస్తాయి. అధీకృత పురపాలక సిబ్బంది కూడా వాటిని చూడవచ్చు.','इस ब्राउज़र प्रोफ़ाइल का उपयोग करने वाले लोग आपकी शिकायतें देख सकते हैं। अधिकृत नगर कर्मचारी भी उनकी समीक्षा कर सकते हैं।')}</p>
  </main>;
}
