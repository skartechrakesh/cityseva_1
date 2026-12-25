import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

import {useState} from 'react';
import {Download} from 'lucide-react';
import {usePreferences} from './preferences';
import {deadlineCounts, isActive, reportCsv, selectReports} from './reporting';
import {averageResolution} from './resolution';

const defaults = {from:'',to:'',category:'',ward:'',status:'',overdue:false};

function download(rows,today) {
  const file = new Blob(['\uFEFF',reportCsv(rows,today)],{type:'text/csv;charset=utf-8'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = 'cityseva-reports-'+today+'.csv';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}

export default function StaffReports({state,t,today,label}) {
  const {lang,tr} = usePreferences();
  const [filters,setFilters] = useState(defaults);
  const invalid = filters.from && filters.to && filters.from > filters.to;
  const rows = selectReports(state.complaints,filters,today);
  const counts = deadlineCounts(rows,today);
  function bind(key) {
    return {value:filters[key],onChange:event=>setFilters({...filters,[key]:event.target.value})};
  }
  const metrics = [
    [tr('Matching reports','సరిపోలిన నివేదికలు','मिलती रिपोर्टें'),rows.length],
    [tr('Active Complaints'),counts.active],
    [tr('Overdue'),counts.overdue],
    [tr('Due today','ఈ రోజు గడువు','आज अंतिम दिन'),counts.dueToday],
    [tr('No target date','గడువు లేదు','तारीख तय नहीं'),counts.unscheduled],
  ];
  const categoriesList = state.routingRules.map(rule=>rule.category);
  const avgTime = averageResolution(rows,lang);
  const anchor = new Date((filters.to || today)+'T12:00:00');
  const trendData = Array.from({length:6},(_,i)=>{
    const date = new Date(anchor.getFullYear(),anchor.getMonth()-5+i,1);
    function sameMonth(time) {
      const value = new Date(time);
      return Number.isFinite(time) && date.getMonth()===value.getMonth() && date.getFullYear()===value.getFullYear();
    }
    return {month:date.toLocaleString(lang,{month:'short',year:'2-digit'}),
      reported:rows.filter(c=>sameMonth(c.createdAt)).length,
      resolved:rows.filter(c=>c.status==='Verified & Closed' && sameMonth(c.updatedAt)).length};
  });
  const palette = ['#196040','#457151','#ab5f19','#366966','#844324','#755448'];
  const categoryChartData = categoriesList.map((cat,i)=>({
    name:t.categories[cat] || cat, value:rows.filter(row=>row.category===cat).length,
    color:palette[i%palette.length]
  })).filter(item=>item.value).sort((a,b)=>b.value-a.value);
  const reportWards=state.complaints.some(c=>c.ward==='Unassigned') ? [...state.wards,{id:'—',name:'Unassigned'}] : state.wards;
  const wardHotspotData = reportWards.filter(w=>!filters.ward || w.name===filters.ward).map(w=>({
    name:w.id, fullName:w.name,
    open:rows.filter(c=>c.ward===w.name && isActive(c)).length,
    closed:rows.filter(c=>c.ward===w.name && c.status==='Verified & Closed').length
  })).sort((a,b)=>b.open-a.open);

  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-xl font-extrabold">{tr('Analytics & Civic Insights')}</h2>
      <span className="text-xs">{label}</span>
    </div>
    <section className="report-filters">
      <div className="report-fields">
        <label>{tr('Reported from','ప్రారంభ తేదీ','दर्ज होने की आरंभ तिथि')}<input type="date" {...bind('from')}/></label>
        <label>{tr('Reported through','ముగింపు తేదీ','दर्ज होने की अंतिम तिथि')}<input type="date" {...bind('to')}/></label>
        <label>{tr('Ward','వార్డు','वार्ड')}<select {...bind('ward')}>
          <option value="">{tr('All Wards')}</option>
          {reportWards.map(w=><option key={w.id}>{w.name}</option>)}
        </select></label>
        <label>{tr('Category','వర్గం','श्रेणी')}<select {...bind('category')}>
          <option value="">{tr('All Categories')}</option>
          {categoriesList.map(c=><option key={c} value={c}>{t.categories[c] || c}</option>)}
        </select></label>
        <label>{tr('Status')}<select {...bind('status')}>
          <option value="">{tr('All Statuses')}</option>
          {Object.entries(t.statuses).map(([key,name])=><option key={key} value={key}>{name}</option>)}
        </select></label>
      </div>
      <div className="flex flex-wrap gap-4 items-center mt-4">
        <label className="flex gap-2 items-center"><input type="checkbox" checked={filters.overdue}
          onChange={e=>setFilters({...filters,overdue:e.target.checked})}/>{tr('Overdue Only')}</label>
        <button className="underline" onClick={()=>setFilters(defaults)}>{tr('Reset filters','ఫిల్టర్లు తొలగించు','फ़िल्टर हटाएँ')}</button>
        <button className="primary ml-auto px-4 py-3" disabled={!rows.length} onClick={()=>download(rows,today)}>
          <Download size={16}/>{tr('Export CSV','CSV డౌన్‌లోడ్','CSV डाउनलोड')}
        </button>
      </div>
      {invalid ? <p role="alert" className="mt-4">{tr('End date must be on or after the start date.','ముగింపు తేదీ ప్రారంభ తేదీ కంటే ముందు ఉండకూడదు.','अंतिम तिथि आरंभ तिथि से पहले नहीं हो सकती।')}</p> :
        <dl className="report-counts" aria-live="polite">{metrics.map(([key,value])=>
          <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>}
    </section>
    {!rows.length ? !invalid && <p role="status">{tr('No matching reports.','నివేదికలు లేవు.','कोई रिपोर्ट नहीं मिली।')}</p> : <>
      <details className="rounded-xl bg-white p-4 text-sm">
        <summary className="font-semibold">{tr('View chart data','గణాంకాలు చూడండి','आँकड़े देखें')}</summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <section><h3 className="font-bold">{t.totalIssues} / {t.resolved}</h3>
            {trendData.map(row=><p key={row.month}>{row.month} · {row.reported} / {row.resolved}</p>)}</section>
          <section><h3 className="font-bold">{tr('Top Issue Categories')}</h3>
            {categoryChartData.map(row=><p key={row.name}>{row.name} · {row.value}</p>)}</section>
          <section><h3 className="font-bold">{tr('Open and closed reports by ward','వార్డుల వారీగా స్థితి','वार्ड के अनुसार स्थिति')}</h3>
            {wardHotspotData.map(row=><p key={row.name}>{row.fullName} · {row.open} / {row.closed}</p>)}</section>
        </div>
      </details>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-[color:var(--line)] shadow-sm">
          <h3 className="font-bold text-sm text-[color:var(--ink)] mb-3">{tr('Issue Trends Over Time (Reported vs. Resolved)')}</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dce2d4" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--muted)' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--muted)' }} />
                <Tooltip />
                <Area type="monotone" dataKey="reported" stroke="#32815a" fill="#a3d4b4" fillOpacity={0.7} name={tr('Reported','నమోదైనవి','दर्ज')} />
                <Area type="monotone" dataKey="resolved" stroke="#11916b" fill="#69dcb9" fillOpacity={0.25} name={t.resolved} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[color:var(--line)] shadow-sm flex flex-col justify-between">
          <h3 className="font-bold text-sm text-[color:var(--ink)] mb-2">{tr('Top Issue Categories')}</h3>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryChartData} dataKey="value" nameKey="name" innerRadius={42} outerRadius={68} paddingAngle={3}>
                  {categoryChartData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <p className="text-center text-xs text-[color:var(--muted)] border-t border-[color:var(--line)] pt-2">
            {tr('Average resolution time','సగటు పరిష్కార సమయం','औसत समाधान समय')} <strong>{avgTime}</strong>
          </p>
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-[color:var(--line)] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="font-bold text-sm text-[color:var(--ink)]">{tr('Ward Hotspot Ranking (Open vs Closed)')}</h3>
          <span className="text-[11px] text-[color:var(--muted)]">{tr('Open and closed reports by ward','వార్డుల వారీగా స్థితి','वार्ड के अनुसार स्थिति')}</span>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={wardHotspotData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#dce2d4" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--ink)' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--muted)' }} />
              <Tooltip />
              <Bar dataKey="open" fill="#32815a" name={tr('Open','తెరిచినవి','खुली')} radius={[6, 6, 0, 0]} />
              <Bar dataKey="closed" fill="#11916b" name={t.resolved} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>}
  </div>;
}
