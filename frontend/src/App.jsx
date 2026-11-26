import React, { useEffect, useMemo, useState } from 'react';
import { Activity, Bot, BriefcaseBusiness, Download, Flame, Plus, RefreshCw, Search, Users } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const emptyForm = {name:'', email:'', company:'', message:'', source_channel:'Website'};
async function request(path, options={}) {
  const response = await fetch(`${API}${path}`, {headers:{'Content-Type':'application/json', ...(options.headers||{})}, ...options});
  if (!response.ok) { const body = await response.json().catch(()=>({})); throw new Error(body.detail || 'Request failed'); }
  return response.json();
}
function Badge({children}) { return <span className={`badge ${String(children).toLowerCase()}`}>{children}</span>; }

export default function App() {
  const [leads,setLeads] = useState([]);
  const [analytics,setAnalytics] = useState({total:0,priorities:{Hot:0,Warm:0,Cold:0},categories:{}});
  const [form,setForm] = useState(emptyForm);
  const [showForm,setShowForm] = useState(false);
  const [query,setQuery] = useState('');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [selected,setSelected] = useState(null);
  async function load() {
    try { const [l,a] = await Promise.all([request('/api/leads'),request('/api/analytics')]); setLeads(l); setAnalytics(a); setError(''); }
    catch(e) { setError(`${e.message}. Is the FastAPI server running?`); }
  }
  useEffect(()=>{load();},[]);
  const filtered = useMemo(()=>leads.filter(x => [x.name,x.email,x.company,x.service_category,x.priority].join(' ').toLowerCase().includes(query.toLowerCase())),[leads,query]);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try { const lead = await request('/api/leads',{method:'POST',body:JSON.stringify(form)}); setForm(emptyForm); setShowForm(false); setSelected(lead); await load(); }
    catch(e) { setError(e.message); } finally { setBusy(false); }
  }
  async function updateStatus(id,status) {
    await request(`/api/leads/${id}`,{method:'PATCH',body:JSON.stringify({status})}); await load();
    if(selected?.id===id) setSelected({...selected,status});
  }
  async function remove(id) {
    if(!confirm('Delete this lead?')) return;
    await request(`/api/leads/${id}`,{method:'DELETE'}); setSelected(null); await load();
  }
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><Bot size={22}/></div><div><b>CYNBIT</b><small>AI LEAD INTELLIGENCE</small></div></div>
      <div className="side-label">WORKSPACE</div><div className="nav active"><Activity size={17}/> Overview</div><div className="nav"><Users size={17}/> Leads <span>{leads.length}</span></div>
      <div className="side-bottom"><div className="online-dot"/> Prototype environment</div>
    </aside>
    <main className="main">
      <header className="topbar"><div><div className="eyebrow">SALES WORKSPACE / OVERVIEW</div><h1>Lead intelligence</h1><p>Qualify incoming enquiries and prioritise the next best action.</p></div><div className="top-actions"><button className="btn ghost" onClick={load}><RefreshCw size={16}/> Refresh</button><a className="btn ghost" href={`${API}/api/export.csv`}><Download size={16}/> Export CSV</a><button className="btn primary" onClick={()=>setShowForm(true)}><Plus size={17}/> Add lead</button></div></header>
      {error && <div className="error">{error}</div>}
      <section className="metrics">
        <Metric icon={<Users/>} label="Total leads" value={analytics.total} note="All captured enquiries"/>
        <Metric icon={<Flame/>} label="Hot leads" value={analytics.priorities?.Hot||0} note="Priority follow-up" accent="hot"/>
        <Metric icon={<Activity/>} label="Warm leads" value={analytics.priorities?.Warm||0} note="Nurture and qualify" accent="warm"/>
        <Metric icon={<BriefcaseBusiness/>} label="Cold leads" value={analytics.priorities?.Cold||0} note="Keep in pipeline" accent="cold"/>
      </section>
      <section className="content-grid">
        <div className="panel leads-panel"><div className="panel-head"><div><h2>Incoming leads</h2><p>AI-enriched customer enquiries</p></div><div className="search"><Search size={16}/><input placeholder="Search leads..." value={query} onChange={e=>setQuery(e.target.value)}/></div></div>
          <div className="table-wrap"><table><thead><tr><th>CONTACT</th><th>SERVICE</th><th>AI SCORE</th><th>PRIORITY</th><th>STATUS</th></tr></thead><tbody>
            {filtered.map(l=><tr key={l.id} onClick={()=>setSelected(l)} className="click-row"><td><b>{l.name}</b><small>{l.company || l.email}</small></td><td>{l.service_category}</td><td><div className="score"><b>{l.lead_score}</b><div><i style={{width:`${l.lead_score}%`}}/></div></div></td><td><Badge>{l.priority}</Badge></td><td><select value={l.status} onClick={e=>e.stopPropagation()} onChange={e=>updateStatus(l.id,e.target.value)}>{['New','Contacted','Qualified','Won','Lost'].map(s=><option key={s}>{s}</option>)}</select></td></tr>)}
            {!filtered.length && <tr><td colSpan="5" className="empty">No leads yet. Add a lead to see the AI workflow.</td></tr>}
          </tbody></table></div>
        </div>
        <div className="panel insight-panel"><div className="panel-head"><div><h2>Service interest</h2><p>Enquiries by category</p></div></div>
          {Object.entries(analytics.categories||{}).map(([k,v])=><div className="category" key={k}><div><span>{k}</span><b>{v}</b></div><div className="bar"><i style={{width:`${analytics.total ? v/analytics.total*100 : 0}%`}}/></div></div>)}
          {!Object.keys(analytics.categories||{}).length && <div className="empty">Category insights will appear when leads arrive.</div>}
          <div className="notice"><Bot size={17}/><span><b>AI assist is active</b><small>Extraction, lead scoring and follow-up drafts are generated when a lead is submitted.</small></span></div>
        </div>
      </section>
      <footer>Prototype • Scores are explainable heuristics, not predicted conversion probabilities.</footer>
    </main>
    {showForm && <div className="modal-backdrop" onClick={()=>setShowForm(false)}><form className="modal" onSubmit={submit} onClick={e=>e.stopPropagation()}><div className="modal-title"><div><h2>Add a new lead</h2><p>Submit an enquiry to run the AI qualification pipeline.</p></div><button type="button" className="close" onClick={()=>setShowForm(false)}>×</button></div>
      <label>Full name<input required minLength="2" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Priya Sharma"/></label>
      <label>Email address<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="priya@company.com"/></label>
      <label>Company <em>Optional</em><input value={form.company} onChange={e=>setForm({...form,company:e.target.value})} placeholder="Company name"/></label>
      <label>Customer enquiry<textarea required minLength="10" rows="5" value={form.message} onChange={e=>setForm({...form,message:e.target.value})} placeholder="Tell us what the customer is looking for..."/></label>
      <label>Source<select value={form.source_channel} onChange={e=>setForm({...form,source_channel:e.target.value})}><option>Website</option><option>Email</option><option>Referral</option><option>LinkedIn</option><option>Other</option></select></label>
      <div className="modal-actions"><button type="button" className="btn ghost" onClick={()=>setShowForm(false)}>Cancel</button><button className="btn primary" disabled={busy}>{busy?'Analysing...':'Analyse lead →'}</button></div>
    </form></div>}
    {selected && <div className="drawer-backdrop" onClick={()=>setSelected(null)}><aside className="drawer" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setSelected(null)}>×</button><div className="eyebrow">LEAD PROFILE</div><h2>{selected.name}</h2><p className="muted">{selected.email} {selected.company ? `· ${selected.company}` : ''}</p><div className="detail-score"><strong>{selected.lead_score}</strong><span>/ 100 AI lead score</span><Badge>{selected.priority}</Badge></div><h3>Requirement analysis</h3><p>{selected.requirement || selected.message}</p><div className="detail-row"><span>Service category</span><b>{selected.service_category}</b></div><div className="detail-row"><span>Budget</span><b>{selected.budget || 'Not specified'}</b></div><div className="detail-row"><span>Timeline</span><b>{selected.timeline || 'Not specified'}</b></div><h3>Why this score?</h3><ul>{(selected.score_reasons||[]).map(x=><li key={x}>{x}</li>)}</ul><h3>Suggested next step</h3><p>{selected.recommendation}</p><h3>Follow-up email draft</h3><pre>{selected.email_draft}</pre><div className="drawer-actions"><button className="btn ghost" onClick={()=>remove(selected.id)}>Delete</button><select value={selected.status} onChange={e=>updateStatus(selected.id,e.target.value)}>{['New','Contacted','Qualified','Won','Lost'].map(s=><option key={s}>{s}</option>)}</select></div><small className="muted">Analysis mode: {selected.ai_mode}</small></aside></div>}
  </div>;
}
function Metric({icon,label,value,note,accent}) {return <div className="metric"><div className={`metric-icon ${accent||''}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong><small>{note}</small></div></div>}
