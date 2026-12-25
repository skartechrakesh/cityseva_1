import {useState} from 'react';
import {ArrowRight, ArrowUpRight, Bell, ChevronDown, CircleCheck, CirclePlus, ClipboardList, Clock3, Construction, Droplets, Ellipsis, Globe2, LampWallUp, LoaderCircle, LogIn, LogOut, Menu, Moon, Search, Sun, Trash2, Waves, X, Map} from 'lucide-react';
import Skyline from './Skyline';
import {usePreferences} from './preferences';

export function Header({t,live,role,navigate,notify,unread,assist}) {
  const {lang,setLang,dark,toggle,tr} = usePreferences();
  const [open,setOpen] = useState(false);
  const isStaff = Boolean(live?.email);
  const landing = role==='public';
  const theme = dark ? tr('Light mode','లైట్ మోడ్','लाइट मोड') : tr('Dark mode','డార్క్ మోడ్','डार्क मोड');
  function home(){
    setOpen(false);
    if (isStaff) window.scrollTo(0,0); else if (live) live.home(); else navigate('public');
  }
  return <header className="site-header" onKeyDown={e=>{if(e.key==='Escape') setOpen(false)}}>
    <a className="skip" href="#content">{tr('Skip to content','విషయానికి వెళ్లండి','मुख्य सामग्री पर जाएँ')}</a>
    <div className="wrap bar">
      <button className="brand" onClick={home} aria-label="CitySeva"><img alt="" src="/favicon.svg"/><span>City<b>Seva</b></span></button>
      <nav id="portal-nav" className={open?'links expanded':'links'} onClick={()=>setOpen(false)}>
        {!live ? Object.keys(t.roles).map(r=><button key={r} onClick={()=>navigate(r)}>{t.roles[r]}</button>) :
          isStaff ? <span>{t.roles[role]} · {live.email}</span> : <>
            <button aria-current={landing?'page':undefined} onClick={home}>{t.home}</button>
            {landing && <a href="#public-map">{tr('Issue Map','సమస్యల మ్యాప్','समस्या मानचित्र')}</a>}
            <button onClick={()=>landing?live.openResident('complaints'):navigate('complaints')}>{t.myComplaints}</button>
            {landing && <a href="#how">{tr('How it Works','ఎలా పనిచేస్తుంది','कैसे काम करता है')}</a>}
          </>}
        <button className="mobile-assistant" onClick={assist}>{tr('Ask CitySeva','సిటీ సేవను అడగండి','सिटीसेवा से पूछें')}</button>
      </nav>
      <div className="tools">
        <label className="language"><Globe2 size={17}/><select aria-label="Language / భాష / भाषा" value={lang} onChange={e=>setLang(e.target.value)}>
          <option value="en">English</option><option value="te">తెలుగు</option><option value="hi">हिन्दी</option>
        </select><ChevronDown size={14}/></label>
        <button className="icon-btn" onClick={toggle} title={theme} aria-label={theme}>{dark?<Sun/>:<Moon/>}</button>
        {!landing && <button className="icon-btn" onClick={notify} aria-label={t.notifications}><Bell/>{unread>0 && <sup>{unread}</sup>}</button>}
        {live && <button className="staff-btn" onClick={isStaff?live.logout:live.login}>{isStaff?<LogOut/>:<LogIn/>}{isStaff?tr('Sign out','నిష్క్రమించండి','साइन आउट'):tr('Staff sign in','సిబ్బంది లాగిన్','स्टाफ लॉगिन')}</button>}
        <button className="icon-btn menu-btn" aria-expanded={open} aria-controls="portal-nav" aria-label={tr('Menu','మెనూ','मेन्यू')} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
      </div>
    </div>
  </header>;
}

const icons = [Construction,Trash2,LampWallUp,Waves,Droplets,Ellipsis];
const colors = ['blue','green','orange','purple','cyan','slate'];
export function Introduction({loading,t,stats,report,categories,complaints,choose}) {
  const {tr,lang}=usePreferences();
  return <>
    <section className="hero">
      <Skyline/>
      <div className="wrap intro">
        <div className="eyebrow"><i/>{tr('Municipal services portal','పురపాలక సేవల పోర్టల్','नगर सेवा पोर्टल')}</div>
        <h1>{tr('Your city,','మీ నగరం,','आपका शहर,')} <span>{tr('your voice.','మీ స్వరం.','आपकी आवाज़।')}</span></h1>
        <p>{tr('Report local issues, track progress, and help make your neighbourhood a better place to live.','స్థానిక సమస్యలను నివేదించండి, పురోగతిని తెలుసుకోండి. మీ పరిసరాలను మెరుగుపరచడంలో భాగస్వాములు కండి.','स्थानीय समस्याएँ दर्ज करें, प्रगति पर नज़र रखें और अपने इलाके को बेहतर बनाने में मदद करें।')}</p>
        <div className="actions">
          <button className="primary" onClick={report}><CirclePlus/>{t.reportBtn}</button>
          <a href="#tracker" onClick={()=>document.getElementById('reference')?.focus({preventScroll:true})}><Search/>{t.trackBtn}</a>
        </div>
      </div>
    </section>
    <div className="wrap">
      <dl className="pulse">
        {[[ClipboardList,t.totalIssues,stats.total,'blue'],[Clock3,t.pending,stats.pending,'orange'],[LoaderCircle,t.inProgress,stats.inProgress,'purple'],[CircleCheck,t.resolved,stats.resolved,'green']].map(([Icon,label,n,tone])=>
          <div key={label} className={tone}><dt><span className="tile"><Icon/></span>{label}</dt><dd>{loading ? '…' : n.toLocaleString(lang)}</dd></div>)}
      </dl>
      <section className="categories">
        <div className="section-heading"><h2>{tr('Explore by category','వర్గాల వారీగా చూడండి','श्रेणी के अनुसार देखें')}</h2>
          <button onClick={()=>choose('ALL')}><Map size={17}/>{tr('View issue map','మ్యాప్ చూడండి','मानचित्र देखें')}<ArrowRight size={16}/></button></div>
        <div className="category-grid">
          {categories.map((cat,i)=>{
            const Icon=icons[i] || Ellipsis;
            const count=complaints.filter(c=>c.category===cat).length;
            return <button key={cat} className={colors[i]} onClick={()=>choose(cat)}>
              <span className="tile"><Icon/></span><ArrowUpRight size={17}/>
              <strong>{t.categories[cat] || cat}</strong>
              <small>{loading ? '…' : count.toLocaleString(lang)} {tr(count===1?'report':'reports','నివేదికలు','रिपोर्ट')}</small>
            </button>;
          })}
        </div>
      </section>
    </div>
  </>;
}

export function Process({t}) {
  const {tr}=usePreferences();
  const steps=[
    tr('Describe the issue and enter its address.','వివరణ మరియు చిరునామా ఇవ్వండి.','विवरण और पता लिखें।'),
    tr('An officer checks your report.','అధికారి నివేదికను పరిశీలిస్తారు.','अधिकारी आपकी रिपोर्ट की जाँच करते हैं।'),
    tr('The officer assigns a field team.','అధికారి బృందానికి పని అప్పగిస్తారు.','अधिकारी टीम को काम सौंपते हैं।'),
    tr('The team uploads repair photos.','బృందం మరమ్మతు ఫోటోలను జత చేస్తుంది.','टीम मरम्मत की तस्वीरें अपलोड करती है।'),
    tr('Confirm the repair or reopen your report.','మరమ్మతును నిర్ధారించండి లేదా ఫిర్యాదును తిరిగి తెరవండి.','मरम्मत की पुष्टि करें या शिकायत फिर खोलें।')
  ];
  return <section id="how" className="wrap steps"><h2>{tr('How it works','ఎలా పనిచేస్తుంది','कैसे काम करता है')}</h2>
    <ol>{steps.map((text,i)=><li key={i}><b>{i+1}</b><strong>{t.processSteps[i]}</strong><p>{text}</p></li>)}</ol>
  </section>;
}
