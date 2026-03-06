import { useState, useEffect, useCallback } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8080/api/v1";
const fmt = (n) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n ?? 0);

const request = async (path, opts = {}, token) => {
  const res = await fetch(`${API}${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...opts.headers },
  });
  if (!res.ok) { const err = await res.json().catch(() => ({})); throw new Error(err.message || `HTTP ${res.status}`); }
  if (res.status === 204) return null;
  return res.json();
};

const GlobalStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700;800&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body, #root { height: 100%; }
    body { font-family: 'Outfit', sans-serif; background: #07030f; color: #ede9ff; font-size: 14px; overflow-x: hidden; }
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: rgba(139,92,246,0.25); border-radius: 4px; }
    @keyframes fadeUp { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
    @keyframes spin   { to { transform: rotate(360deg); } }
    @keyframes orb1   { 0%,100%{transform:translate(0,0) scale(1)} 40%{transform:translate(80px,-60px) scale(1.1)} 70%{transform:translate(-40px,80px) scale(0.92)} }
    @keyframes orb2   { 0%,100%{transform:translate(0,0) scale(1)} 35%{transform:translate(-90px,55px) scale(1.12)} 65%{transform:translate(60px,-35px) scale(0.94)} }
    @keyframes orb3   { 0%,100%{transform:translate(0,0)} 50%{transform:translate(50px,50px)} }
    .fu  { animation: fadeUp 0.5s cubic-bezier(.22,1,.36,1) both; }
    .fu1 { animation: fadeUp 0.5s 0.06s cubic-bezier(.22,1,.36,1) both; }
    .fu2 { animation: fadeUp 0.5s 0.12s cubic-bezier(.22,1,.36,1) both; }
    .fu3 { animation: fadeUp 0.5s 0.18s cubic-bezier(.22,1,.36,1) both; }
    .fu4 { animation: fadeUp 0.5s 0.24s cubic-bezier(.22,1,.36,1) both; }
    .glass { background: rgba(255,255,255,0.035); backdrop-filter: blur(28px); -webkit-backdrop-filter: blur(28px); border: 1px solid rgba(255,255,255,0.07); border-radius: 22px; transition: border-color 0.3s; }
    .glass:hover { border-color: rgba(139,92,246,0.22); }
    .glass-strong { background: rgba(255,255,255,0.065); backdrop-filter: blur(36px); -webkit-backdrop-filter: blur(36px); border: 1px solid rgba(255,255,255,0.11); border-radius: 22px; }
    input, select, textarea { background: rgba(255,255,255,0.045); border: 1px solid rgba(255,255,255,0.09); color: #ede9ff; font-family: 'Outfit', sans-serif; font-size: 13px; padding: 11px 16px; border-radius: 12px; outline: none; width: 100%; transition: all 0.2s; }
    input:focus, select:focus, textarea:focus { border-color: rgba(139,92,246,0.55); box-shadow: 0 0 0 3px rgba(139,92,246,0.12); background: rgba(255,255,255,0.075); }
    input::placeholder { color: rgba(237,233,255,0.28); }
    button { cursor: pointer; font-family: 'Outfit', sans-serif; }
    select option { background: #1a0d2e; color: #ede9ff; }
  `}</style>
);

const BgOrbs = () => (
  <div style={{ position:"fixed", inset:0, overflow:"hidden", zIndex:0, pointerEvents:"none" }}>
    <div style={{ position:"absolute", top:"8%",  left:"12%",  width:520, height:520, borderRadius:"50%", background:"radial-gradient(circle, rgba(139,92,246,0.22) 0%, transparent 68%)", animation:"orb1 20s ease-in-out infinite" }} />
    <div style={{ position:"absolute", top:"45%", right:"8%",  width:620, height:620, borderRadius:"50%", background:"radial-gradient(circle, rgba(59,130,246,0.16) 0%, transparent 68%)", animation:"orb2 25s ease-in-out infinite" }} />
    <div style={{ position:"absolute", bottom:"4%",left:"38%", width:440, height:440, borderRadius:"50%", background:"radial-gradient(circle, rgba(236,72,153,0.12) 0%, transparent 68%)", animation:"orb3 17s ease-in-out infinite" }} />
    <div style={{ position:"absolute", top:"30%", left:"50%",  width:300, height:300, borderRadius:"50%", background:"radial-gradient(circle, rgba(6,182,212,0.10) 0%, transparent 68%)", animation:"orb1 13s 4s ease-in-out infinite" }} />
  </div>
);

const Btn = ({ children, onClick, variant="primary", disabled, style={} }) => {
  const v = {
    primary:   { background:"linear-gradient(135deg,#8b5cf6,#6366f1)", color:"#fff", border:"none", boxShadow:"0 4px 22px rgba(139,92,246,0.38)" },
    secondary: { background:"rgba(255,255,255,0.055)", color:"#c4b5fd", border:"1px solid rgba(139,92,246,0.28)" },
    danger:    { background:"rgba(239,68,68,0.07)", color:"#f87171", border:"1px solid rgba(239,68,68,0.22)" },
    ghost:     { background:"transparent", color:"rgba(237,233,255,0.45)", border:"none" },
  };
  return (
    <button onClick={onClick} disabled={disabled}
      style={{ padding:"10px 20px", borderRadius:12, fontSize:13, fontWeight:600, letterSpacing:"0.01em", transition:"all 0.2s", opacity:disabled?0.4:1, ...v[variant], ...style }}
      onMouseEnter={(e)=>{ if(!disabled){e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.filter="brightness(1.12)";} }}
      onMouseLeave={(e)=>{ e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.filter="brightness(1)"; }}
    >{children}</button>
  );
};

const Badge = ({ children, color="#8b5cf6" }) => (
  <span style={{ background:`${color}1e`, color, border:`1px solid ${color}40`, borderRadius:8, padding:"3px 10px", fontSize:11, fontWeight:600, letterSpacing:"0.03em" }}>{children}</span>
);

const Spinner = () => (
  <div style={{ width:16, height:16, border:"2px solid rgba(139,92,246,0.18)", borderTop:"2px solid #8b5cf6", borderRadius:"50%", animation:"spin 0.7s linear infinite", display:"inline-block" }} />
);

const Toast = ({ msg, type }) => msg ? (
  <div style={{ position:"fixed", bottom:28, right:28, zIndex:9999, background:type==="error"?"rgba(239,68,68,0.11)":"rgba(34,197,94,0.11)", border:`1px solid ${type==="error"?"rgba(239,68,68,0.32)":"rgba(34,197,94,0.32)"}`, backdropFilter:"blur(20px)", color:type==="error"?"#f87171":"#4ade80", padding:"12px 22px", borderRadius:14, animation:"fadeUp 0.3s ease", fontSize:13, fontWeight:500 }}>{msg}</div>
) : null;

const Modal = ({ title, children, onClose }) => (
  <div style={{ position:"fixed", inset:0, zIndex:1000, background:"rgba(4,0,16,0.72)", display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(10px)" }}
    onClick={(e)=>e.target===e.currentTarget&&onClose()}>
    <div className="glass-strong fu" style={{ width:448, padding:34 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:26 }}>
        <span style={{ fontFamily:"Space Grotesk", fontWeight:700, fontSize:17, background:"linear-gradient(135deg,#c4b5fd,#818cf8)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>{title}</span>
        <Btn variant="ghost" onClick={onClose} style={{ padding:"4px 10px", fontSize:20, lineHeight:1 }}>×</Btn>
      </div>
      {children}
    </div>
  </div>
);

const Field = ({ label, children, style={} }) => (
  <div style={{ marginBottom:16, ...style }}>
    {label && <div style={{ fontSize:11, color:"rgba(196,181,253,0.55)", letterSpacing:"0.09em", marginBottom:7, textTransform:"uppercase", fontWeight:600 }}>{label}</div>}
    {children}
  </div>
);

const Page = ({ children, title, subtitle, action }) => (
  <div style={{ padding:"38px 44px", position:"relative", zIndex:1 }}>
    <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:34 }}>
      <div className="fu">
        <h1 style={{ fontFamily:"Space Grotesk", fontWeight:800, fontSize:28, background:"linear-gradient(135deg,#ede9ff 0%,#c4b5fd 100%)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", marginBottom:6, lineHeight:1.2 }}>{title}</h1>
        {subtitle && <p style={{ color:"rgba(237,233,255,0.38)", fontSize:13 }}>{subtitle}</p>}
      </div>
      {action && <div className="fu">{action}</div>}
    </div>
    {children}
  </div>
);

// ── Auth ──────────────────────────────────────────────────────────────────────
const AuthScreen = ({ onAuth }) => {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name:"", email:"", password:"" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setLoading(true); setError("");
    try { const d = await request(`/auth/${mode}`, { method:"POST", body:JSON.stringify(form) }); onAuth(d.token); }
    catch(e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", position:"relative" }}>
      <div className="fu" style={{ width:400, position:"relative", zIndex:1 }}>
        <div style={{ textAlign:"center", marginBottom:42 }}>
          <div style={{ display:"inline-flex", alignItems:"center", justifyContent:"center", width:64, height:64, borderRadius:20, background:"linear-gradient(135deg,#8b5cf6,#6366f1)", boxShadow:"0 8px 40px rgba(139,92,246,0.45)", marginBottom:18, fontSize:26 }}>💎</div>
          <div style={{ fontFamily:"Space Grotesk", fontWeight:800, fontSize:28, background:"linear-gradient(135deg,#ede9ff,#c4b5fd)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", letterSpacing:"0.02em" }}>FINTRACK</div>
          <div style={{ color:"rgba(237,233,255,0.32)", fontSize:11, marginTop:5, letterSpacing:"0.14em", fontWeight:500 }}>PERSONAL FINANCE INTELLIGENCE</div>
        </div>
        <div className="glass-strong" style={{ padding:34 }}>
          <div style={{ display:"flex", marginBottom:28, background:"rgba(0,0,0,0.22)", borderRadius:14, padding:5 }}>
            {["login","register"].map((m)=>(
              <button key={m} onClick={()=>{ setMode(m); setError(""); }}
                style={{ flex:1, padding:"9px 0", borderRadius:10, border:"none", background:mode===m?"linear-gradient(135deg,rgba(139,92,246,0.32),rgba(99,102,241,0.18))":"transparent", color:mode===m?"#c4b5fd":"rgba(237,233,255,0.32)", fontFamily:"Outfit", fontSize:12, fontWeight:600, letterSpacing:"0.09em", textTransform:"uppercase", transition:"all 0.22s", cursor:"pointer", boxShadow:mode===m?"0 2px 14px rgba(139,92,246,0.18),inset 0 0 0 1px rgba(139,92,246,0.28)":"none" }}>
                {m}
              </button>
            ))}
          </div>
          {mode==="register" && <Field label="Name"><input placeholder="Your name" value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} /></Field>}
          <Field label="Email"><input type="email" placeholder="you@example.com" value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})} /></Field>
          <Field label="Password" style={{ marginBottom:26 }}><input type="password" placeholder="••••••••" value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})} onKeyDown={(e)=>e.key==="Enter"&&submit()} /></Field>
          {error && <div style={{ color:"#f87171", fontSize:12, marginBottom:18, padding:"10px 14px", background:"rgba(239,68,68,0.08)", borderRadius:10, border:"1px solid rgba(239,68,68,0.2)" }}>{error}</div>}
          <Btn onClick={submit} disabled={loading} style={{ width:"100%", padding:"13px 0", fontSize:14 }}>
            {loading ? <Spinner /> : mode==="login" ? "Sign In" : "Create Account"}
          </Btn>
        </div>
      </div>
    </div>
  );
};

// ── Sidebar ───────────────────────────────────────────────────────────────────
const NAV = [
  { id:"dashboard",    label:"Dashboard",    icon:"◈" },
  { id:"accounts",     label:"Accounts",     icon:"⬡" },
  { id:"transactions", label:"Transactions", icon:"⇄" },
  { id:"budgets",      label:"Budgets",      icon:"◎" },
  { id:"ai",           label:"AI Analyst",   icon:"✦" },
];

const Sidebar = ({ active, onNav, onLogout }) => (
  <div style={{ width:224, minHeight:"100vh", position:"fixed", left:0, top:0, bottom:0, zIndex:100, background:"rgba(7,3,15,0.55)", backdropFilter:"blur(28px)", WebkitBackdropFilter:"blur(28px)", borderRight:"1px solid rgba(255,255,255,0.055)", display:"flex", flexDirection:"column" }}>
    <div style={{ padding:"26px 20px 18px", borderBottom:"1px solid rgba(255,255,255,0.055)" }}>
      <div style={{ display:"flex", alignItems:"center", gap:11 }}>
        <div style={{ width:34, height:34, borderRadius:10, background:"linear-gradient(135deg,#8b5cf6,#6366f1)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, boxShadow:"0 4px 18px rgba(139,92,246,0.38)", flexShrink:0 }}>💎</div>
        <div>
          <div style={{ fontFamily:"Space Grotesk", fontWeight:700, fontSize:15, background:"linear-gradient(135deg,#ede9ff,#c4b5fd)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>FINTRACK</div>
          <div style={{ color:"rgba(237,233,255,0.28)", fontSize:10, letterSpacing:"0.08em" }}>v1.0.0</div>
        </div>
      </div>
    </div>
    <nav style={{ flex:1, padding:"14px 12px" }}>
      {NAV.map((item)=>(
        <button key={item.id} onClick={()=>onNav(item.id)}
          style={{ display:"flex", alignItems:"center", gap:11, width:"100%", padding:"10px 14px", borderRadius:13, border:"none", marginBottom:4, background:active===item.id?"linear-gradient(135deg,rgba(139,92,246,0.22),rgba(99,102,241,0.11))":"transparent", color:active===item.id?"#c4b5fd":"rgba(237,233,255,0.38)", fontFamily:"Outfit", fontSize:13, fontWeight:active===item.id?600:400, cursor:"pointer", transition:"all 0.2s", boxShadow:active===item.id?"inset 0 0 0 1px rgba(139,92,246,0.28)":"none" }}
          onMouseEnter={(e)=>{ if(active!==item.id){e.currentTarget.style.background="rgba(255,255,255,0.035)"; e.currentTarget.style.color="rgba(237,233,255,0.65)";} }}
          onMouseLeave={(e)=>{ if(active!==item.id){e.currentTarget.style.background="transparent"; e.currentTarget.style.color="rgba(237,233,255,0.38)";} }}>
          <span style={{ fontSize:16, width:20, textAlign:"center" }}>{item.icon}</span>
          {item.label}
          {active===item.id && <div style={{ marginLeft:"auto", width:5, height:5, borderRadius:"50%", background:"#8b5cf6", boxShadow:"0 0 10px #8b5cf6" }} />}
        </button>
      ))}
    </nav>
    <div style={{ padding:"12px", borderTop:"1px solid rgba(255,255,255,0.055)" }}>
      <button onClick={onLogout}
        style={{ display:"flex", alignItems:"center", gap:10, width:"100%", padding:"10px 14px", borderRadius:13, border:"none", background:"transparent", color:"rgba(237,233,255,0.32)", fontFamily:"Outfit", fontSize:13, cursor:"pointer", transition:"all 0.2s" }}
        onMouseEnter={(e)=>{ e.currentTarget.style.color="#f87171"; e.currentTarget.style.background="rgba(239,68,68,0.06)"; }}
        onMouseLeave={(e)=>{ e.currentTarget.style.color="rgba(237,233,255,0.32)"; e.currentTarget.style.background="transparent"; }}>
        <span>⏻</span> Sign Out
      </button>
    </div>
  </div>
);

// ── Dashboard ─────────────────────────────────────────────────────────────────
const Dashboard = ({ token }) => {
  const [accounts, setAccounts] = useState([]);
  const [budgets,  setBudgets]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  useEffect(()=>{ Promise.all([request("/accounts",{},token),request("/budgets",{},token)]).then(([a,b])=>{ setAccounts(a); setBudgets(b); setLoading(false); }); },[token]);

  const totalBalance = accounts.reduce((s,a)=>s+parseFloat(a.balance||0),0);
  const totalSpent   = budgets.reduce((s,b)=>s+parseFloat(b.spent||0),0);
  const totalBudget  = budgets.reduce((s,b)=>s+parseFloat(b.monthlyLimit||0),0);
  const exceeded     = budgets.filter(b=>b.exceeded).length;

  if(loading) return <Page title="Dashboard"><div style={{ color:"rgba(237,233,255,0.38)", display:"flex", gap:10, alignItems:"center" }}><Spinner /> Loading...</div></Page>;

  const stats = [
    { label:"Total Balance",    value:fmt(totalBalance), grad:"linear-gradient(135deg,#8b5cf6,#6366f1)", icon:"◈" },
    { label:"Accounts",         value:accounts.length,   grad:"linear-gradient(135deg,#3b82f6,#06b6d4)", icon:"⬡" },
    { label:"Spent This Month", value:fmt(totalSpent),   grad:totalSpent>totalBudget?"linear-gradient(135deg,#ef4444,#f97316)":"linear-gradient(135deg,#10b981,#06b6d4)", icon:"⇄" },
    { label:"Budget Alerts",    value:exceeded,          grad:exceeded>0?"linear-gradient(135deg,#ef4444,#ec4899)":"linear-gradient(135deg,#10b981,#84cc16)", icon:exceeded>0?"⚠":"✓", sub:exceeded>0?`${exceeded} over limit`:"All on track" },
  ];

  return (
    <Page title="Dashboard" subtitle={new Date().toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:18, marginBottom:28 }}>
        {stats.map((s,i)=>(
          <div key={s.label} className={`glass fu${i+1}`} style={{ padding:24, position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", inset:0, background:s.grad, opacity:0.07, borderRadius:22 }} />
            <div style={{ fontSize:20, marginBottom:12 }}>{s.icon}</div>
            <div style={{ fontSize:11, color:"rgba(237,233,255,0.38)", letterSpacing:"0.09em", marginBottom:8, fontWeight:600, textTransform:"uppercase" }}>{s.label}</div>
            <div style={{ fontFamily:"Space Grotesk", fontWeight:800, fontSize:26, background:s.grad, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>{s.value}</div>
            {s.sub && <div style={{ fontSize:11, color:"rgba(237,233,255,0.35)", marginTop:6 }}>{s.sub}</div>}
          </div>
        ))}
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
        <div className="glass fu2" style={{ padding:26 }}>
          <div style={{ fontFamily:"Space Grotesk", fontWeight:600, fontSize:14, color:"rgba(196,181,253,0.65)", letterSpacing:"0.04em", marginBottom:20 }}>Accounts</div>
          {accounts.length===0 ? <div style={{ color:"rgba(237,233,255,0.3)", fontSize:13 }}>No accounts yet.</div>
            : accounts.map(a=>(
              <div key={a.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"13px 0", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                <div><div style={{ fontWeight:600, marginBottom:5 }}>{a.name}</div><Badge color={a.type==="CHECKING"?"#8b5cf6":"#06b6d4"}>{a.type}</Badge></div>
                <div style={{ fontFamily:"Space Grotesk", fontWeight:700, fontSize:17, background:"linear-gradient(135deg,#c4b5fd,#818cf8)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>{fmt(a.balance)}</div>
              </div>
            ))}
        </div>
        <div className="glass fu3" style={{ padding:26 }}>
          <div style={{ fontFamily:"Space Grotesk", fontWeight:600, fontSize:14, color:"rgba(196,181,253,0.65)", letterSpacing:"0.04em", marginBottom:20 }}>Budget Status</div>
          {budgets.length===0 ? <div style={{ color:"rgba(237,233,255,0.3)", fontSize:13 }}>No budgets set.</div>
            : budgets.map(b=>{
              const pct=Math.min(100,(parseFloat(b.spent)/parseFloat(b.monthlyLimit))*100);
              const col=b.exceeded?"#ef4444":pct>75?"#f59e0b":"#10b981";
              return (
                <div key={b.id} style={{ marginBottom:16 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:7 }}>
                    <span style={{ fontWeight:500 }}>{b.category}</span>
                    <span style={{ color:col, fontSize:12, fontWeight:600 }}>{fmt(b.spent)} / {fmt(b.monthlyLimit)}</span>
                  </div>
                  <div style={{ height:5, background:"rgba(255,255,255,0.06)", borderRadius:4, overflow:"hidden" }}>
                    <div style={{ height:"100%", width:`${pct}%`, borderRadius:4, background:`linear-gradient(90deg,${col}77,${col})`, boxShadow:`0 0 14px ${col}55`, transition:"width 0.9s cubic-bezier(.22,1,.36,1)" }} />
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </Page>
  );
};

// ── Accounts ──────────────────────────────────────────────────────────────────
const Accounts = ({ token, toast }) => {
  const [accounts, setAccounts] = useState([]);
  const [modal,    setModal]    = useState(false);
  const [form,     setForm]     = useState({ name:"", type:"CHECKING" });
  const [loading,  setLoading]  = useState(true);
  const load = useCallback(()=>request("/accounts",{},token).then(setAccounts).finally(()=>setLoading(false)),[token]);
  useEffect(()=>{ load(); },[load]);
  const create = async()=>{ await request("/accounts",{method:"POST",body:JSON.stringify(form)},token); toast("Account created","success"); setModal(false); setForm({name:"",type:"CHECKING"}); load(); };
  const del    = async(id)=>{ await request(`/accounts/${id}`,{method:"DELETE"},token); toast("Deleted","success"); load(); };

  return (
    <Page title="Accounts" subtitle="Manage your financial accounts" action={<Btn onClick={()=>setModal(true)}>+ New Account</Btn>}>
      {loading ? <div style={{ color:"rgba(237,233,255,0.38)", display:"flex", gap:10, alignItems:"center" }}><Spinner /> Loading...</div> : (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(290px,1fr))", gap:18 }}>
          {accounts.map((a,i)=>(
            <div key={a.id} className={`glass fu${(i%4)+1}`} style={{ padding:26, position:"relative", overflow:"hidden" }}>
              <div style={{ position:"absolute", top:-30, right:-30, width:130, height:130, borderRadius:"50%", background:a.type==="CHECKING"?"rgba(139,92,246,0.12)":"rgba(6,182,212,0.11)" }} />
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
                <Badge color={a.type==="CHECKING"?"#8b5cf6":"#06b6d4"}>{a.type}</Badge>
                <Btn variant="danger" onClick={()=>del(a.id)} style={{ padding:"4px 10px", fontSize:12 }}>✕</Btn>
              </div>
              <div style={{ fontFamily:"Space Grotesk", fontWeight:700, fontSize:16, marginBottom:10 }}>{a.name}</div>
              <div style={{ fontFamily:"Space Grotesk", fontWeight:800, fontSize:30, background:a.type==="CHECKING"?"linear-gradient(135deg,#c4b5fd,#818cf8)":"linear-gradient(135deg,#67e8f9,#06b6d4)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>{fmt(a.balance)}</div>
              <div style={{ fontSize:11, color:"rgba(237,233,255,0.28)", marginTop:10 }}>Created {new Date(a.createdAt).toLocaleDateString("en-GB")}</div>
            </div>
          ))}
          {accounts.length===0 && <div style={{ color:"rgba(237,233,255,0.32)", fontSize:13 }}>No accounts yet.</div>}
        </div>
      )}
      {modal && (
        <Modal title="New Account" onClose={()=>setModal(false)}>
          <Field label="Account Name"><input placeholder="e.g. Main Checking" value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} /></Field>
          <Field label="Type" style={{ marginBottom:26 }}><select value={form.type} onChange={(e)=>setForm({...form,type:e.target.value})}><option value="CHECKING">CHECKING</option><option value="SAVINGS">SAVINGS</option></select></Field>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}><Btn variant="secondary" onClick={()=>setModal(false)}>Cancel</Btn><Btn onClick={create}>Create</Btn></div>
        </Modal>
      )}
    </Page>
  );
};

// ── Transactions ──────────────────────────────────────────────────────────────
const Transactions = ({ token, toast }) => {
  const [accounts, setAccounts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [txns,     setTxns]     = useState([]);
  const [modal,    setModal]    = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [form,     setForm]     = useState({ amount:"", type:"EXPENSE", category:"", date:new Date().toISOString().split("T")[0], note:"" });
  useEffect(()=>{ request("/accounts",{},token).then(a=>{ setAccounts(a); if(a.length) setSelected(a[0].id); }); },[token]);
  useEffect(()=>{ if(!selected) return; setLoading(true); request(`/transactions?accountId=${selected}`,{},token).then(setTxns).finally(()=>setLoading(false)); },[selected,token]);
  const reload = ()=>request(`/transactions?accountId=${selected}`,{},token).then(setTxns);
  const create = async()=>{ await request("/transactions",{method:"POST",body:JSON.stringify({...form,accountId:selected,amount:parseFloat(form.amount)})},token); toast("Added","success"); setModal(false); setForm({amount:"",type:"EXPENSE",category:"",date:new Date().toISOString().split("T")[0],note:""}); reload(); };
  const del    = async(id)=>{ await request(`/transactions/${id}`,{method:"DELETE"},token); toast("Deleted","success"); reload(); };

  return (
    <Page title="Transactions" subtitle="Track your income and expenses" action={selected&&<Btn onClick={()=>setModal(true)}>+ Add Transaction</Btn>}>
      {accounts.length>1 && (
        <div style={{ display:"flex", gap:8, marginBottom:22 }}>
          {accounts.map(a=>(
            <button key={a.id} onClick={()=>setSelected(a.id)}
              style={{ padding:"8px 20px", borderRadius:24, border:`1px solid ${selected===a.id?"rgba(139,92,246,0.5)":"rgba(255,255,255,0.08)"}`, background:selected===a.id?"rgba(139,92,246,0.15)":"transparent", color:selected===a.id?"#c4b5fd":"rgba(237,233,255,0.38)", fontFamily:"Outfit", fontSize:12, cursor:"pointer", transition:"all 0.2s", fontWeight:selected===a.id?600:400 }}>
              {a.name}
            </button>
          ))}
        </div>
      )}
      <div className="glass" style={{ overflow:"hidden", padding:0 }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 130px 110px 120px 60px", padding:"14px 26px", borderBottom:"1px solid rgba(255,255,255,0.055)", color:"rgba(237,233,255,0.28)", fontSize:11, letterSpacing:"0.09em", fontWeight:600, textTransform:"uppercase" }}>
          <span>Description</span><span>Category</span><span>Date</span><span style={{ textAlign:"right" }}>Amount</span><span />
        </div>
        {loading ? <div style={{ padding:30, color:"rgba(237,233,255,0.38)", display:"flex", gap:10, alignItems:"center" }}><Spinner /> Loading...</div>
          : txns.length===0 ? <div style={{ padding:30, color:"rgba(237,233,255,0.3)", fontSize:13 }}>No transactions yet.</div>
          : txns.map(t=>(
            <div key={t.id}
              style={{ display:"grid", gridTemplateColumns:"1fr 130px 110px 120px 60px", padding:"14px 26px", borderBottom:"1px solid rgba(255,255,255,0.04)", transition:"background 0.15s" }}
              onMouseEnter={(e)=>e.currentTarget.style.background="rgba(255,255,255,0.022)"}
              onMouseLeave={(e)=>e.currentTarget.style.background="transparent"}>
              <div><div style={{ fontWeight:500, marginBottom:3 }}>{t.note||t.category}</div><div style={{ fontSize:11, color:"rgba(237,233,255,0.28)" }}>#{t.id}</div></div>
              <div style={{ alignSelf:"center" }}><Badge color={t.type==="INCOME"?"#10b981":"#ef4444"}>{t.category}</Badge></div>
              <div style={{ alignSelf:"center", color:"rgba(237,233,255,0.38)", fontSize:12 }}>{t.date}</div>
              <div style={{ alignSelf:"center", textAlign:"right", fontFamily:"Space Grotesk", fontWeight:700, fontSize:15, background:t.type==="INCOME"?"linear-gradient(135deg,#4ade80,#06b6d4)":"linear-gradient(135deg,#f87171,#ec4899)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
                {t.type==="INCOME"?"+":"-"}{fmt(t.amount)}
              </div>
              <div style={{ alignSelf:"center", textAlign:"right" }}><Btn variant="danger" onClick={()=>del(t.id)} style={{ padding:"4px 10px", fontSize:11 }}>✕</Btn></div>
            </div>
          ))}
      </div>
      {modal && (
        <Modal title="Add Transaction" onClose={()=>setModal(false)}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <Field label="Amount" style={{ marginBottom:0 }}><input type="number" placeholder="0.00" value={form.amount} onChange={(e)=>setForm({...form,amount:e.target.value})} /></Field>
            <Field label="Type"   style={{ marginBottom:0 }}><select value={form.type} onChange={(e)=>setForm({...form,type:e.target.value})}><option value="EXPENSE">EXPENSE</option><option value="INCOME">INCOME</option></select></Field>
          </div>
          <Field label="Category" style={{ marginTop:14 }}><input placeholder="Food, Salary, Rent…" value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})} /></Field>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <Field label="Date" style={{ marginBottom:0 }}><input type="date" value={form.date} onChange={(e)=>setForm({...form,date:e.target.value})} /></Field>
            <Field label="Note" style={{ marginBottom:0 }}><input placeholder="Optional" value={form.note} onChange={(e)=>setForm({...form,note:e.target.value})} /></Field>
          </div>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:26 }}><Btn variant="secondary" onClick={()=>setModal(false)}>Cancel</Btn><Btn onClick={create}>Add</Btn></div>
        </Modal>
      )}
    </Page>
  );
};

// ── Budgets ───────────────────────────────────────────────────────────────────
const Budgets = ({ token, toast }) => {
  const [budgets, setBudgets] = useState([]);
  const [modal,   setModal]   = useState(false);
  const [form,    setForm]    = useState({ category:"", monthlyLimit:"" });
  const [loading, setLoading] = useState(true);
  const load = useCallback(()=>request("/budgets",{},token).then(setBudgets).finally(()=>setLoading(false)),[token]);
  useEffect(()=>{ load(); },[load]);
  const create = async()=>{ await request("/budgets",{method:"POST",body:JSON.stringify({...form,monthlyLimit:parseFloat(form.monthlyLimit)})},token); toast("Budget created","success"); setModal(false); setForm({category:"",monthlyLimit:""}); load(); };
  const del    = async(id)=>{ await request(`/budgets/${id}`,{method:"DELETE"},token); toast("Removed","success"); load(); };

  return (
    <Page title="Budgets" subtitle="Monthly spending limits by category" action={<Btn onClick={()=>setModal(true)}>+ New Budget</Btn>}>
      {loading ? <div style={{ color:"rgba(237,233,255,0.38)", display:"flex", gap:10, alignItems:"center" }}><Spinner /> Loading...</div> : (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))", gap:18 }}>
          {budgets.map((b,i)=>{
            const pct=Math.min(100,(parseFloat(b.spent)/parseFloat(b.monthlyLimit))*100);
            const col=b.exceeded?"#ef4444":pct>75?"#f59e0b":"#10b981";
            return (
              <div key={b.id} className={`glass fu${(i%4)+1}`} style={{ padding:26, position:"relative", overflow:"hidden" }}>
                <div style={{ position:"absolute", top:-24, right:-24, width:110, height:110, borderRadius:"50%", background:`${col}0e` }} />
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
                  <div>
                    <div style={{ fontFamily:"Space Grotesk", fontWeight:700, fontSize:17, marginBottom:7 }}>{b.category}</div>
                    {b.exceeded && <Badge color="#ef4444">Over Budget</Badge>}
                  </div>
                  <Btn variant="danger" onClick={()=>del(b.id)} style={{ padding:"4px 10px", fontSize:12 }}>✕</Btn>
                </div>
                <div style={{ height:6, background:"rgba(255,255,255,0.055)", borderRadius:6, marginBottom:14, overflow:"hidden" }}>
                  <div style={{ height:"100%", width:`${pct}%`, borderRadius:6, background:`linear-gradient(90deg,${col}66,${col})`, boxShadow:`0 0 16px ${col}50`, transition:"width 1s cubic-bezier(.22,1,.36,1)" }} />
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:12 }}>
                  <span><span style={{ color:"rgba(237,233,255,0.38)" }}>Spent </span><span style={{ color:col, fontWeight:600 }}>{fmt(b.spent)}</span></span>
                  <span><span style={{ color:"rgba(237,233,255,0.38)" }}>Limit </span><span style={{ fontWeight:600 }}>{fmt(b.monthlyLimit)}</span></span>
                </div>
                <div style={{ paddingTop:12, borderTop:"1px solid rgba(255,255,255,0.05)", display:"flex", justifyContent:"space-between", fontSize:13 }}>
                  <span style={{ color:"rgba(237,233,255,0.38)" }}>Remaining</span>
                  <span style={{ color:col, fontWeight:700, fontFamily:"Space Grotesk" }}>{fmt(b.remaining)}</span>
                </div>
              </div>
            );
          })}
          {budgets.length===0 && <div style={{ color:"rgba(237,233,255,0.32)", fontSize:13 }}>No budgets yet.</div>}
        </div>
      )}
      {modal && (
        <Modal title="New Budget" onClose={()=>setModal(false)}>
          <Field label="Category"><input placeholder="Food, Rent, Transport…" value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})} /></Field>
          <Field label="Monthly Limit (£)" style={{ marginBottom:26 }}><input type="number" placeholder="500.00" value={form.monthlyLimit} onChange={(e)=>setForm({...form,monthlyLimit:e.target.value})} /></Field>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}><Btn variant="secondary" onClick={()=>setModal(false)}>Cancel</Btn><Btn onClick={create}>Create</Btn></div>
        </Modal>
      )}
    </Page>
  );
};

// ── AI Analyst ────────────────────────────────────────────────────────────────
const AIAnalyst = ({ token }) => {
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState("");
  const [question,setQuestion]= useState("");
  const [chatting,setChatting]= useState(false);
  const [answer,  setAnswer]  = useState("");

  const gatherData = async () => {
    const [accounts,budgets] = await Promise.all([request("/accounts",{},token),request("/budgets",{},token)]);
    const txns = await Promise.all(accounts.map(a=>request(`/transactions?accountId=${a.id}`,{},token)));
    return { accounts, budgets, transactions:txns.flat() };
  };

  const analyse = async () => {
    setLoading(true); setInsight("");
    const data = await gatherData();
    const res  = await fetch("https://api.anthropic.com/v1/messages",{ method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:1000, messages:[{ role:"user", content:`You are a personal finance analyst. Analyse this data and give 4-5 specific actionable insights. Be concise. Use £.\n\nData: ${JSON.stringify(data)}\n\nFormat each insight on its own line starting with a relevant emoji.` }] }) });
    const r = await res.json();
    setInsight(r.content?.[0]?.text||"Could not generate insights.");
    setLoading(false);
  };

  const ask = async () => {
    if(!question.trim()) return;
    setChatting(true); setAnswer("");
    const data = await gatherData();
    const res  = await fetch("https://api.anthropic.com/v1/messages",{ method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:800, messages:[{ role:"user", content:`Personal finance assistant. Answer concisely. Use £.\n\nData: ${JSON.stringify(data)}\n\nQuestion: ${question}` }] }) });
    const r = await res.json();
    setAnswer(r.content?.[0]?.text||"Could not answer.");
    setChatting(false);
  };

  return (
    <Page title="AI Analyst" subtitle="Claude-powered insights on your finances">
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
        <div className="glass fu1" style={{ padding:30 }}>
          <div style={{ fontFamily:"Space Grotesk", fontWeight:700, fontSize:17, background:"linear-gradient(135deg,#c4b5fd,#818cf8)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", marginBottom:8 }}>✦ Financial Insights</div>
          <p style={{ color:"rgba(237,233,255,0.38)", fontSize:12, marginBottom:22, lineHeight:1.7 }}>AI analyses your accounts, transactions and budgets to surface personalised insights.</p>
          <Btn onClick={analyse} disabled={loading} style={{ width:"100%", padding:"13px 0", marginBottom:22 }}>
            {loading?<span style={{ display:"flex", gap:8, justifyContent:"center", alignItems:"center" }}><Spinner /> Analysing…</span>:"✦ Analyse My Finances"}
          </Btn>
          {insight && <div style={{ background:"rgba(0,0,0,0.22)", border:"1px solid rgba(139,92,246,0.18)", borderRadius:16, padding:20, fontSize:13, lineHeight:1.95, color:"rgba(237,233,255,0.72)", whiteSpace:"pre-wrap", animation:"fadeUp 0.4s ease" }}>{insight}</div>}
        </div>
        <div className="glass fu2" style={{ padding:30 }}>
          <div style={{ fontFamily:"Space Grotesk", fontWeight:700, fontSize:17, background:"linear-gradient(135deg,#67e8f9,#818cf8)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", marginBottom:8 }}>⬡ Ask Anything</div>
          <p style={{ color:"rgba(237,233,255,0.38)", fontSize:12, marginBottom:18, lineHeight:1.7 }}>Ask AI anything about your financial data.</p>
          {["Am I on track this month?","Which category do I overspend on?","How much have I saved?"].map(q=>(
            <button key={q} onClick={()=>setQuestion(q)}
              style={{ display:"block", width:"100%", textAlign:"left", padding:"9px 14px", marginBottom:8, borderRadius:11, border:"1px solid rgba(255,255,255,0.07)", background:"rgba(255,255,255,0.025)", color:"rgba(237,233,255,0.45)", fontFamily:"Outfit", fontSize:12, cursor:"pointer", transition:"all 0.2s" }}
              onMouseEnter={(e)=>{ e.currentTarget.style.borderColor="rgba(139,92,246,0.38)"; e.currentTarget.style.color="#c4b5fd"; e.currentTarget.style.background="rgba(139,92,246,0.08)"; }}
              onMouseLeave={(e)=>{ e.currentTarget.style.borderColor="rgba(255,255,255,0.07)"; e.currentTarget.style.color="rgba(237,233,255,0.45)"; e.currentTarget.style.background="rgba(255,255,255,0.025)"; }}>
              → {q}
            </button>
          ))}
          <textarea placeholder="Ask a custom question…" value={question} onChange={(e)=>setQuestion(e.target.value)} style={{ height:82, resize:"none", marginBottom:12, marginTop:8 }} />
          <Btn onClick={ask} disabled={chatting} style={{ width:"100%", marginBottom:18 }}>
            {chatting?<span style={{ display:"flex", gap:8, justifyContent:"center", alignItems:"center" }}><Spinner /> Thinking…</span>:"Ask AI"}
          </Btn>
          {answer && <div style={{ background:"rgba(0,0,0,0.22)", border:"1px solid rgba(99,102,241,0.22)", borderRadius:16, padding:20, fontSize:13, lineHeight:1.95, color:"rgba(237,233,255,0.72)", whiteSpace:"pre-wrap", animation:"fadeUp 0.4s ease" }}>{answer}</div>}
        </div>
      </div>
    </Page>
  );
};

// ── Root ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [token, setToken] = useState(null);
  const [page,  setPage]  = useState("dashboard");
  const [toast, setToast] = useState({ msg:"", type:"success" });
  const showToast = (msg, type="success") => { setToast({msg,type}); setTimeout(()=>setToast({msg:"",type:"success"}),3000); };

  if(!token) return <><GlobalStyle /><BgOrbs /><AuthScreen onAuth={setToken} /></>;

  return (
    <>
      <GlobalStyle />
      <BgOrbs />
      <div style={{ display:"flex", minHeight:"100vh" }}>
        <Sidebar active={page} onNav={setPage} onLogout={()=>{ setToken(null); setPage("dashboard"); }} />
        <main style={{ marginLeft:224, flex:1, minHeight:"100vh", position:"relative", zIndex:1 }}>
          {page==="dashboard"    && <Dashboard    token={token} />}
          {page==="accounts"     && <Accounts     token={token} toast={showToast} />}
          {page==="transactions" && <Transactions token={token} toast={showToast} />}
          {page==="budgets"      && <Budgets      token={token} toast={showToast} />}
          {page==="ai"           && <AIAnalyst    token={token} />}
        </main>
      </div>
      <Toast msg={toast.msg} type={toast.type} />
    </>
  );
}
