import { useState, useRef, useCallback } from "react";

// ─── Themes ──────────────────────────────────────────────────────────────────
const THEMES = {
  dark: {
    bg:           "#0A0A0F",
    bgSecondary:  "#0E0E1A",
    surface:      "rgba(255,255,255,0.04)",
    surfaceHover: "rgba(255,255,255,0.07)",
    border:       "rgba(255,255,255,0.07)",
    borderFocus:  "rgba(255,255,255,0.22)",
    text:         "#F0F0F5",
    textSub:      "#888",
    textMuted:    "#444",
    input:        "rgba(255,255,255,0.05)",
    navBg:        "rgba(10,10,15,0.96)",
    pillBg:       "rgba(255,255,255,0.05)",
    colorScheme:  "dark",
  },
  light: {
    bg:           "#F2F3F7",
    bgSecondary:  "#FFFFFF",
    surface:      "rgba(0,0,0,0.04)",
    surfaceHover: "rgba(0,0,0,0.07)",
    border:       "rgba(0,0,0,0.09)",
    borderFocus:  "rgba(0,0,0,0.28)",
    text:         "#12121A",
    textSub:      "#666",
    textMuted:    "#BBB",
    input:        "rgba(0,0,0,0.04)",
    navBg:        "rgba(242,243,247,0.96)",
    pillBg:       "rgba(0,0,0,0.06)",
    colorScheme:  "light",
  },
};

// ─── Data ────────────────────────────────────────────────────────────────────
const CATEGORIES = {
  income: [
    { id:"salary",     label:"Salario",   icon:"💼", color:"#00D4AA" },
    { id:"freelance",  label:"Freelance", icon:"💻", color:"#7B61FF" },
    { id:"investment", label:"Inversión", icon:"📈", color:"#00B8D4" },
    { id:"other_in",   label:"Otro",      icon:"✨", color:"#4CAF50" },
  ],
  expense: [
    { id:"food",          label:"Comida",      icon:"🍔", color:"#FF6B6B" },
    { id:"transport",     label:"Transporte",  icon:"🚗", color:"#FFB347" },
    { id:"housing",       label:"Vivienda",    icon:"🏠", color:"#A78BFA" },
    { id:"health",        label:"Salud",       icon:"💊", color:"#F472B6" },
    { id:"entertainment", label:"Ocio",        icon:"🎬", color:"#60A5FA" },
    { id:"shopping",      label:"Compras",     icon:"🛍️", color:"#FB923C" },
    { id:"education",     label:"Educación",   icon:"📚", color:"#34D399" },
    { id:"other_ex",      label:"Otro",        icon:"📦", color:"#94A3B8" },
  ],
};

const CURRENCIES = [
  { code:"MXN", label:"Peso mexicano"   },
  { code:"USD", label:"Dólar americano" },
  { code:"EUR", label:"Euro"            },
  { code:"COP", label:"Peso colombiano" },
  { code:"ARS", label:"Peso argentino"  },
];

const MONTHS     = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
const MONTH_FULL = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const AVATARS    = ["🧑‍💻","👨‍💼","👩‍💼","🧑‍🎨","👨‍🍳","👩‍🚀","🦊","🐼"];

const SAMPLE_DATA = [
  { id:1,  type:"income",  category:"salary",        amount:3500, note:"Salario mensual",            date:"2026-04-01" },
  { id:2,  type:"expense", category:"housing",       amount:850,  note:"Renta apartamento",          date:"2026-04-02" },
  { id:3,  type:"expense", category:"food",          amount:120,  note:"Supermercado",               date:"2026-04-05" },
  { id:4,  type:"income",  category:"freelance",     amount:800,  note:"Proyecto web",               date:"2026-04-08" },
  { id:5,  type:"expense", category:"transport",     amount:65,   note:"Gasolina",                   date:"2026-04-10" },
  { id:6,  type:"expense", category:"entertainment", amount:45,   note:"Netflix + Spotify",          date:"2026-04-12" },
  { id:7,  type:"expense", category:"shopping",      amount:230,  note:"Ropa",                       date:"2026-04-14" },
  { id:8,  type:"expense", category:"health",        amount:80,   note:"Farmacia",                   date:"2026-04-16" },
  { id:9,  type:"income",  category:"investment",    amount:150,  note:"Dividendos ETF",             date:"2026-04-18" },
  { id:10, type:"expense", category:"food",          amount:95,   note:"Restaurantes",               date:"2026-04-19" },
  { id:11, type:"income",  category:"salary",        amount:3500, note:"Salario mensual",            date:"2026-03-01" },
  { id:12, type:"expense", category:"housing",       amount:850,  note:"Renta apartamento",          date:"2026-03-02" },
  { id:13, type:"expense", category:"food",          amount:310,  note:"Supermercado + restaurantes",date:"2026-03-10" },
  { id:14, type:"expense", category:"transport",     amount:90,   note:"Transporte público",         date:"2026-03-15" },
  { id:15, type:"income",  category:"freelance",     amount:400,  note:"Consultoría",                date:"2026-03-20" },
  { id:16, type:"income",  category:"salary",        amount:3500, note:"Salario mensual",            date:"2026-02-01" },
  { id:17, type:"expense", category:"housing",       amount:850,  note:"Renta apartamento",          date:"2026-02-02" },
  { id:18, type:"expense", category:"shopping",      amount:450,  note:"San Valentín + ropa",        date:"2026-02-14" },
  { id:19, type:"expense", category:"food",          amount:280,  note:"Comida mes",                 date:"2026-02-20" },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────
const fmtCurrency = (amount, currency="MXN") =>
  new Intl.NumberFormat("es-MX",{ style:"currency", currency, minimumFractionDigits:0 }).format(amount);

const getCatInfo = (type, id) => {
  const list = type==="income" ? CATEGORIES.income : CATEGORIES.expense;
  return list.find(c=>c.id===id) || { label:"Otro", icon:"📦", color:"#94A3B8" };
};

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [transactions,   setTransactions]   = useState(SAMPLE_DATA);
  const [screen,         setScreen]         = useState("home");
  const [animIn,         setAnimIn]         = useState(true);
  const [toast,          setToast]          = useState(null);
  const [selMonth,       setSelMonth]       = useState({ year:2026, month:3 });
  const [addForm,        setAddForm]        = useState({ type:"expense", category:"", amount:"", note:"", date:"2026-04-20" });
  // Settings
  const [darkMode,       setDarkMode]       = useState(true);
  const [currency,       setCurrency]       = useState("MXN");
  const [notifications,  setNotifications]  = useState(true);
  const [budgetAlert,    setBudgetAlert]    = useState(true);
  const [monthlyBudget,  setMonthlyBudget]  = useState(2000);
  const [profile,        setProfile]        = useState({ name:"Alejandro G.", email:"ale@ejemplo.com", avatar:"🧑‍💻" });
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft,   setProfileDraft]   = useState({ name:"Alejandro G.", email:"ale@ejemplo.com", avatar:"🧑‍💻" });

  const nextId = useRef(100);
  const T      = darkMode ? THEMES.dark : THEMES.light;
  const fmt    = (a) => fmtCurrency(a, currency);

  const navigate = useCallback((s) => {
    setAnimIn(false);
    setTimeout(() => { setScreen(s); setAnimIn(true); }, 140);
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(()=>setToast(null), 2500); };

  // Monthly aggregates
  const monthTxns    = transactions.filter(t => { const d=new Date(t.date); return d.getFullYear()===selMonth.year && d.getMonth()===selMonth.month; });
  const totalIncome  = monthTxns.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
  const totalExpense = monthTxns.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0);
  const balance      = totalIncome - totalExpense;

  const addTransaction = () => {
    if (!addForm.category || !addForm.amount || !addForm.date) return;
    const t = { ...addForm, id:nextId.current++, amount:parseFloat(addForm.amount) };
    setTransactions(p=>[t,...p]);
    setAddForm({ type:"expense", category:"", amount:"", note:"", date:"2026-04-20" });
    showToast(t.type==="income" ? "✅ Ingreso registrado" : "✅ Gasto registrado");
    navigate("home");
  };

  const deleteTransaction = (id) => { setTransactions(p=>p.filter(t=>t.id!==id)); showToast("🗑️ Eliminado"); };

  const expenseByCategory = CATEGORIES.expense.map(cat => {
    const total = monthTxns.filter(t=>t.type==="expense"&&t.category===cat.id).reduce((s,t)=>s+t.amount,0);
    return { ...cat, total };
  }).filter(c=>c.total>0).sort((a,b)=>b.total-a.total);

  const last6 = Array.from({length:6},(_,i)=>{
    const d=new Date(2026,selMonth.month-i,1); const y=d.getFullYear(),m=d.getMonth();
    const txns=transactions.filter(t=>{const td=new Date(t.date);return td.getFullYear()===y&&td.getMonth()===m;});
    return { label:MONTHS[m], income:txns.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0), expense:txns.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0) };
  }).reverse();
  const maxBar = Math.max(...last6.map(m=>Math.max(m.income,m.expense)),1);

  const shared = { T, fmt, navigate, showToast };

  return (
    <div style={{ fontFamily:"'DM Sans',sans-serif", background:T.bg, color:T.text, minHeight:"100vh", display:"flex", justifyContent:"center", transition:"background 0.35s, color 0.35s" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet"/>

      <div style={{ width:"100%", maxWidth:390, minHeight:"100vh", display:"flex", flexDirection:"column", position:"relative" }}>

        {/* Toast */}
        {toast && (
          <div style={{ position:"fixed", top:54, left:"50%", transform:"translateX(-50%)", background:darkMode?"rgba(0,212,170,0.14)":"rgba(0,180,140,0.12)", border:"1px solid rgba(0,212,170,0.4)", color:"#00D4AA", padding:"10px 22px", borderRadius:12, fontSize:13, fontWeight:700, zIndex:999, whiteSpace:"nowrap", backdropFilter:"blur(20px)", boxShadow:"0 4px 20px rgba(0,212,170,0.18)" }}>
            {toast}
          </div>
        )}

        {/* Active screen */}
        <div style={{ flex:1, display:"flex", flexDirection:"column", opacity:animIn?1:0, transform:animIn?"translateY(0)":"translateY(10px)", transition:"opacity 0.15s ease, transform 0.15s ease" }}>
          {screen==="home"    && <HomeScreen    {...shared} {...{selMonth,setSelMonth,totalIncome,totalExpense,balance,monthTxns,deleteTransaction,profile}} />}
          {screen==="add"     && <AddScreen     {...shared} {...{addForm,setAddForm,addTransaction}} />}
          {screen==="stats"   && <StatsScreen   {...shared} {...{selMonth,balance,totalIncome,totalExpense,expenseByCategory,last6,maxBar}} />}
          {screen==="profile" && <ProfileScreen {...shared} {...{darkMode,setDarkMode,currency,setCurrency,notifications,setNotifications,budgetAlert,setBudgetAlert,monthlyBudget,setMonthlyBudget,profile,setProfile,editingProfile,setEditingProfile,profileDraft,setProfileDraft,transactions,totalExpense}} />}
        </div>

        {/* Bottom Nav */}
        <nav style={{ display:"flex", justifyContent:"space-around", alignItems:"center", padding:"10px 0 18px", borderTop:`1px solid ${T.border}`, background:T.navBg, backdropFilter:"blur(20px)", position:"sticky", bottom:0, zIndex:100, transition:"background 0.35s, border-color 0.35s" }}>
          {[
            { id:"home",    icon:<HomeIcon />,   label:"Inicio"   },
            { id:"add",     icon:<PlusIcon />,   label:"Agregar"  },
            { id:"stats",   icon:<ChartIcon />,  label:"Análisis" },
            { id:"profile", icon:<PersonIcon />, label:"Perfil"   },
          ].map(({id,icon,label})=>(
            <button key={id} onClick={()=>navigate(id)} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:3, background:"none", border:"none", color:screen===id?"#00D4AA":T.textSub, cursor:"pointer", fontSize:10, fontWeight:700, letterSpacing:"0.05em", textTransform:"uppercase", padding:"4px 12px", transition:"color 0.2s" }}>
              <span style={{ fontSize:id==="add"?25:21 }}>{icon}</span>
              {label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}

// ─── Home ─────────────────────────────────────────────────────────────────────
function HomeScreen({ T, fmt, navigate, selMonth, setSelMonth, totalIncome, totalExpense, balance, monthTxns, deleteTransaction, profile }) {
  const changeMonth = (dir) => setSelMonth(p=>{ let m=p.month+dir,y=p.year; if(m>11){m=0;y++;}if(m<0){m=11;y--;} return{year:y,month:m}; });
  const sorted      = [...monthTxns].sort((a,b)=>new Date(b.date)-new Date(a.date));
  const isPos       = balance>=0;
  const savings     = totalIncome>0 ? Math.round((balance/totalIncome)*100) : 0;

  return (
    <div style={{ flex:1, overflowY:"auto", paddingBottom:8 }}>
      <div style={{ padding:"52px 24px 0", background:`linear-gradient(180deg,${T.bgSecondary} 0%,${T.bg} 100%)`, transition:"background 0.35s" }}>
        {/* Top row */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:26 }}>
          <div>
            <p style={{ margin:0, fontSize:11, color:T.textSub, fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase" }}>Balance mensual</p>
            <h1 style={{ margin:"6px 0 0", fontSize:40, fontWeight:800, letterSpacing:"-1.5px", color:isPos?"#00D4AA":"#FF6B6B", transition:"color 0.3s" }}>{fmt(balance)}</h1>
          </div>
          <button onClick={()=>navigate("profile")} style={{ width:46, height:46, borderRadius:"50%", background:"linear-gradient(135deg,#7B61FF,#00D4AA)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, border:"none", cursor:"pointer", boxShadow:"0 4px 18px rgba(123,97,255,0.38)", transition:"transform 0.15s" }}
            onMouseEnter={e=>e.currentTarget.style.transform="scale(1.06)"} onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"}>
            {profile.avatar}
          </button>
        </div>

        {/* Month nav */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:18 }}>
          <Btn onClick={()=>changeMonth(-1)} T={T}>‹</Btn>
          <span style={{ fontSize:15, fontWeight:700, color:T.text }}>{MONTH_FULL[selMonth.month]} {selMonth.year}</span>
          <Btn onClick={()=>changeMonth(1)}  T={T}>›</Btn>
        </div>

        {/* Mini cards */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:18 }}>
          <MiniCard label="Ingresos" value={fmt(totalIncome)}  color="#00D4AA" arrow="↓" T={T}/>
          <MiniCard label="Gastos"   value={fmt(totalExpense)} color="#FF6B6B" arrow="↑" T={T}/>
        </div>

        {/* Savings bar */}
        {totalIncome>0 && (
          <div style={{ background:T.surface, borderRadius:14, padding:"14px 16px", marginBottom:24, border:`1px solid ${T.border}`, transition:"all 0.35s" }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
              <span style={{ fontSize:12, color:T.textSub, fontWeight:600 }}>Tasa de ahorro</span>
              <span style={{ fontSize:13, fontWeight:800, color:savings>=20?"#00D4AA":savings>=0?"#FFB347":"#FF6B6B" }}>{savings}%</span>
            </div>
            <div style={{ height:6, background:T.border, borderRadius:3, overflow:"hidden" }}>
              <div style={{ height:"100%", width:`${Math.max(0,Math.min(100,savings))}%`, background:savings>=20?"linear-gradient(90deg,#00D4AA,#7B61FF)":savings>=0?"linear-gradient(90deg,#FFB347,#FF8E53)":"#FF6B6B", borderRadius:3, transition:"width 0.7s ease" }}/>
            </div>
          </div>
        )}
      </div>

      {/* List */}
      <div style={{ padding:"0 24px" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
          <h2 style={{ margin:0, fontSize:16, fontWeight:800, color:T.text }}>Movimientos</h2>
          <span style={{ fontSize:12, color:T.textSub, fontWeight:600 }}>{sorted.length} total</span>
        </div>
        {sorted.length===0
          ? <EmptyState T={T}/>
          : sorted.map((t,i)=><TxnRow key={t.id} t={t} fmt={fmt} T={T} delay={i*35} onDelete={()=>deleteTransaction(t.id)}/>)
        }
      </div>
    </div>
  );
}

function MiniCard({ label, value, color, arrow, T }) {
  return (
    <div style={{ background:T.surface, borderRadius:16, padding:16, border:`1px solid ${T.border}`, transition:"all 0.35s" }}>
      <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:8 }}>
        <div style={{ width:28, height:28, borderRadius:8, background:`${color}20`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:800, color }}>{arrow}</div>
        <span style={{ fontSize:11, color:T.textSub, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.06em" }}>{label}</span>
      </div>
      <p style={{ margin:0, fontSize:17, fontWeight:800, color, fontFamily:"'DM Mono',monospace", letterSpacing:"-0.5px" }}>{value}</p>
    </div>
  );
}

function TxnRow({ t, fmt, T, delay, onDelete }) {
  const [vis, setVis] = useState(false);
  const [hov, setHov] = useState(false);
  useState(()=>{ const id=setTimeout(()=>setVis(true),delay); return()=>clearTimeout(id); });
  if(!vis) setTimeout(()=>setVis(true),delay);
  const cat = getCatInfo(t.type, t.category);
  const d   = new Date(t.date);

  return (
    <div style={{ opacity:vis?1:0, transform:vis?"translateX(0)":"translateX(-12px)", transition:"opacity 0.3s ease, transform 0.3s ease", marginBottom:8 }}>
      <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
        style={{ display:"flex", alignItems:"center", gap:13, background:hov?T.surfaceHover:T.surface, borderRadius:16, padding:"13px 15px", border:`1px solid ${T.border}`, transition:"background 0.15s, border-color 0.35s" }}>
        <div style={{ width:42, height:42, borderRadius:13, background:`${cat.color}18`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, flexShrink:0 }}>{cat.icon}</div>
        <div style={{ flex:1, minWidth:0 }}>
          <p style={{ margin:0, fontSize:14, fontWeight:600, color:T.text, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{t.note||cat.label}</p>
          <p style={{ margin:"2px 0 0", fontSize:12, color:T.textSub, fontWeight:500 }}>{cat.label} · {d.getDate()} {MONTHS[d.getMonth()]}</p>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <span style={{ fontSize:15, fontWeight:700, color:t.type==="income"?"#00D4AA":T.text, fontFamily:"'DM Mono',monospace" }}>{t.type==="income"?"+":"-"}{fmt(t.amount)}</span>
          <button onClick={onDelete} style={{ background:"none", border:"none", color:T.textMuted, cursor:"pointer", fontSize:15, padding:"2px 4px", borderRadius:6, transition:"color 0.15s" }}
            onMouseEnter={e=>e.currentTarget.style.color="#FF6B6B"} onMouseLeave={e=>e.currentTarget.style.color=T.textMuted}>✕</button>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ T }) {
  return (
    <div style={{ textAlign:"center", padding:"48px 0", color:T.textMuted }}>
      <div style={{ fontSize:48, marginBottom:12 }}>📭</div>
      <p style={{ margin:0, fontSize:14, fontWeight:500 }}>Sin movimientos este mes</p>
    </div>
  );
}

// ─── Add ──────────────────────────────────────────────────────────────────────
function AddScreen({ T, fmt, navigate, addForm, setAddForm, addTransaction }) {
  const cats    = addForm.type==="income" ? CATEGORIES.income : CATEGORIES.expense;
  const isValid = addForm.category && addForm.amount && parseFloat(addForm.amount)>0 && addForm.date;
  const accent  = addForm.type==="expense" ? "#FF6B6B" : "#00D4AA";

  return (
    <div style={{ flex:1, overflowY:"auto", padding:"52px 24px 32px" }}>
      <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:32 }}>
        <Btn onClick={()=>navigate("home")} T={T} style={{ width:40, height:40, borderRadius:12, fontSize:20 }}>‹</Btn>
        <h1 style={{ margin:0, fontSize:22, fontWeight:800, color:T.text }}>Nuevo movimiento</h1>
      </div>

      {/* Type toggle */}
      <div style={{ display:"flex", background:T.pillBg, borderRadius:14, padding:4, marginBottom:28 }}>
        {[["expense","Gasto","#FF6B6B"],["income","Ingreso","#00D4AA"]].map(([type,label,color])=>(
          <button key={type} onClick={()=>setAddForm(f=>({...f,type,category:""}))}
            style={{ flex:1, padding:"11px", borderRadius:10, border:"none", cursor:"pointer", fontWeight:700, fontSize:14, transition:"all 0.2s", background:addForm.type===type?color:"transparent", color:addForm.type===type?"#0A0A0F":T.textSub }}>
            {label}
          </button>
        ))}
      </div>

      {/* Amount */}
      <div style={{ marginBottom:24 }}>
        <FieldLabel text="Monto" T={T}/>
        <div style={{ position:"relative" }}>
          <span style={{ position:"absolute", left:20, top:"50%", transform:"translateY(-50%)", fontSize:26, color:T.textMuted, fontWeight:700, pointerEvents:"none" }}>$</span>
          <input type="number" placeholder="0" value={addForm.amount} onChange={e=>setAddForm(f=>({...f,amount:e.target.value}))}
            style={{ width:"100%", background:T.input, border:`2px solid ${T.border}`, borderRadius:16, padding:"18px 20px 18px 50px", fontSize:34, fontWeight:800, color:T.text, fontFamily:"'DM Mono',monospace", textAlign:"center", boxSizing:"border-box", outline:"none", letterSpacing:"-1px", transition:"border-color 0.2s, background 0.35s" }}
            onFocus={e=>e.target.style.borderColor=accent} onBlur={e=>e.target.style.borderColor=T.border}/>
        </div>
      </div>

      {/* Category */}
      <div style={{ marginBottom:24 }}>
        <FieldLabel text="Categoría" T={T}/>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10 }}>
          {cats.map(cat=>(
            <button key={cat.id} onClick={()=>setAddForm(f=>({...f,category:cat.id}))}
              style={{ background:addForm.category===cat.id?`${cat.color}22`:T.surface, border:`2px solid ${addForm.category===cat.id?cat.color:T.border}`, borderRadius:14, padding:"12px 8px", cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", gap:6, transition:"all 0.15s" }}>
              <span style={{ fontSize:22 }}>{cat.icon}</span>
              <span style={{ fontSize:9, color:addForm.category===cat.id?cat.color:T.textSub, fontWeight:700, textAlign:"center" }}>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Note */}
      <div style={{ marginBottom:18 }}>
        <FieldLabel text="Nota (opcional)" T={T}/>
        <input type="text" placeholder="Descripción…" value={addForm.note} onChange={e=>setAddForm(f=>({...f,note:e.target.value}))}
          style={{ width:"100%", background:T.input, border:`2px solid ${T.border}`, borderRadius:14, padding:"14px 16px", fontSize:15, color:T.text, fontFamily:"'DM Sans',sans-serif", boxSizing:"border-box", outline:"none", transition:"border-color 0.2s, background 0.35s" }}
          onFocus={e=>e.target.style.borderColor=T.borderFocus} onBlur={e=>e.target.style.borderColor=T.border}/>
      </div>

      {/* Date */}
      <div style={{ marginBottom:32 }}>
        <FieldLabel text="Fecha" T={T}/>
        <input type="date" value={addForm.date} onChange={e=>setAddForm(f=>({...f,date:e.target.value}))}
          style={{ width:"100%", background:T.input, border:`2px solid ${T.border}`, borderRadius:14, padding:"14px 16px", fontSize:15, color:T.text, fontFamily:"'DM Sans',sans-serif", boxSizing:"border-box", outline:"none", colorScheme:T.colorScheme, transition:"border-color 0.2s, background 0.35s" }}
          onFocus={e=>e.target.style.borderColor=T.borderFocus} onBlur={e=>e.target.style.borderColor=T.border}/>
      </div>

      <button onClick={addTransaction} disabled={!isValid}
        style={{ width:"100%", padding:"18px", borderRadius:16, border:"none", cursor:isValid?"pointer":"not-allowed", fontSize:16, fontWeight:800, background:isValid?(addForm.type==="expense"?"linear-gradient(135deg,#FF6B6B,#FF8E53)":"linear-gradient(135deg,#00D4AA,#7B61FF)"):T.surface, color:isValid?"#0A0A0F":T.textMuted, transition:"all 0.2s", boxShadow:isValid?`0 8px 24px ${accent}40`:"none" }}>
        {addForm.type==="expense" ? "Registrar gasto" : "Registrar ingreso"}
      </button>
    </div>
  );
}

// ─── Stats ────────────────────────────────────────────────────────────────────
function StatsScreen({ T, fmt, selMonth, balance, totalIncome, totalExpense, expenseByCategory, last6, maxBar }) {
  return (
    <div style={{ flex:1, overflowY:"auto", padding:"52px 24px 24px" }}>
      <h1 style={{ margin:"0 0 4px", fontSize:22, fontWeight:800, color:T.text }}>Análisis</h1>
      <p style={{ margin:"0 0 28px", fontSize:13, color:T.textSub, fontWeight:500 }}>{MONTH_FULL[selMonth.month]} {selMonth.year}</p>

      {/* Bar chart */}
      <div style={{ background:T.surface, borderRadius:20, padding:"20px 16px", border:`1px solid ${T.border}`, marginBottom:18, transition:"all 0.35s" }}>
        <p style={{ margin:"0 0 18px", fontSize:11, color:T.textSub, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.08em" }}>Últimos 6 meses</p>
        <div style={{ display:"flex", alignItems:"flex-end", gap:8, height:96 }}>
          {last6.map((m,i)=>(
            <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:6, height:"100%" }}>
              <div style={{ flex:1, display:"flex", alignItems:"flex-end", gap:3, width:"100%" }}>
                <div style={{ flex:1, background:"linear-gradient(180deg,#00D4AA,#009f82)", borderRadius:"4px 4px 0 0", height:`${(m.income/maxBar)*100}%`, minHeight:m.income>0?4:0, transition:"height 0.7s ease" }}/>
                <div style={{ flex:1, background:"linear-gradient(180deg,#FF6B6B,#cc3333)", borderRadius:"4px 4px 0 0", height:`${(m.expense/maxBar)*100}%`, minHeight:m.expense>0?4:0, transition:"height 0.7s ease" }}/>
              </div>
              <span style={{ fontSize:10, color:T.textSub, fontWeight:600 }}>{m.label}</span>
            </div>
          ))}
        </div>
        <div style={{ display:"flex", gap:16, marginTop:14 }}>
          {[["#00D4AA","Ingresos"],["#FF6B6B","Gastos"]].map(([c,l])=>(
            <div key={l} style={{ display:"flex", alignItems:"center", gap:6 }}>
              <div style={{ width:10, height:10, borderRadius:3, background:c }}/>
              <span style={{ fontSize:11, color:T.textSub, fontWeight:600 }}>{l}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Summary tiles */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginBottom:18 }}>
        {[["Ingresos",fmt(totalIncome),"#00D4AA"],["Gastos",fmt(totalExpense),"#FF6B6B"],["Ahorro",fmt(balance),balance>=0?"#7B61FF":"#FF6B6B"]].map(([l,v,c])=>(
          <div key={l} style={{ background:T.surface, borderRadius:14, padding:"14px 10px", textAlign:"center", border:`1px solid ${T.border}`, transition:"all 0.35s" }}>
            <p style={{ margin:"0 0 6px", fontSize:10, color:T.textSub, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.06em" }}>{l}</p>
            <p style={{ margin:0, fontSize:12, fontWeight:800, color:c, fontFamily:"'DM Mono',monospace" }}>{v}</p>
          </div>
        ))}
      </div>

      {/* Category breakdown */}
      {expenseByCategory.length>0 && (
        <div style={{ background:T.surface, borderRadius:20, padding:20, border:`1px solid ${T.border}`, transition:"all 0.35s" }}>
          <p style={{ margin:"0 0 18px", fontSize:11, color:T.textSub, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.08em" }}>Gastos por categoría</p>
          {expenseByCategory.map((cat,i)=>{
            const pct = totalExpense>0?(cat.total/totalExpense)*100:0;
            return (
              <div key={cat.id} style={{ marginBottom:i<expenseByCategory.length-1?16:0 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <span style={{ fontSize:18 }}>{cat.icon}</span>
                    <span style={{ fontSize:13, fontWeight:600, color:T.text }}>{cat.label}</span>
                  </div>
                  <div>
                    <span style={{ fontSize:13, fontWeight:700, fontFamily:"'DM Mono',monospace", color:T.text }}>{fmt(cat.total)}</span>
                    <span style={{ fontSize:11, color:T.textSub, marginLeft:8 }}>{Math.round(pct)}%</span>
                  </div>
                </div>
                <div style={{ height:5, background:T.border, borderRadius:3, overflow:"hidden" }}>
                  <div style={{ height:"100%", width:`${pct}%`, background:cat.color, borderRadius:3, transition:"width 0.8s ease" }}/>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Profile ──────────────────────────────────────────────────────────────────
function ProfileScreen({ T, fmt, navigate, showToast, darkMode, setDarkMode, currency, setCurrency, notifications, setNotifications, budgetAlert, setBudgetAlert, monthlyBudget, setMonthlyBudget, profile, setProfile, editingProfile, setEditingProfile, profileDraft, setProfileDraft, transactions, totalExpense }) {
  const totalTxns  = transactions.length;
  const totalIn    = transactions.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
  const totalEx    = transactions.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0);
  const totalSaved = totalIn - totalEx;
  const budgetPct  = monthlyBudget>0 ? Math.min(100,Math.round((totalExpense/monthlyBudget)*100)) : 0;
  const budgetOk   = budgetPct<80;

  const saveProfile = () => { setProfile({...profileDraft}); setEditingProfile(false); showToast("✅ Perfil actualizado"); };

  return (
    <div style={{ flex:1, overflowY:"auto", padding:"52px 24px 24px" }}>
      <h1 style={{ margin:"0 0 24px", fontSize:22, fontWeight:800, color:T.text }}>Perfil</h1>

      {/* ── Profile card ── */}
      <div style={{ background:`linear-gradient(135deg,rgba(123,97,255,0.12),rgba(0,212,170,0.10))`, border:`1px solid ${T.border}`, borderRadius:22, padding:"22px 20px", marginBottom:16, position:"relative", overflow:"hidden", transition:"all 0.35s" }}>
        <div style={{ position:"absolute", top:-50, right:-50, width:140, height:140, borderRadius:"50%", background:"linear-gradient(135deg,rgba(123,97,255,0.1),rgba(0,212,170,0.07))", pointerEvents:"none" }}/>

        {!editingProfile ? (
          <div style={{ display:"flex", alignItems:"center", gap:16 }}>
            <div style={{ width:66, height:66, borderRadius:"50%", background:"linear-gradient(135deg,#7B61FF,#00D4AA)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:30, flexShrink:0, boxShadow:"0 6px 20px rgba(123,97,255,0.4)" }}>
              {profile.avatar}
            </div>
            <div style={{ flex:1 }}>
              <h2 style={{ margin:"0 0 3px", fontSize:19, fontWeight:800, color:T.text }}>{profile.name}</h2>
              <p style={{ margin:0, fontSize:13, color:T.textSub }}>{profile.email}</p>
            </div>
            <button onClick={()=>{ setProfileDraft({...profile}); setEditingProfile(true); }}
              style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:10, padding:"8px 14px", color:T.text, cursor:"pointer", fontSize:13, fontWeight:600, transition:"all 0.2s" }}>
              Editar
            </button>
          </div>
        ) : (
          <div>
            {/* Avatar picker */}
            <FieldLabel text="Elige avatar" T={T}/>
            <div style={{ display:"flex", gap:8, marginBottom:18, flexWrap:"wrap" }}>
              {AVATARS.map(a=>(
                <button key={a} onClick={()=>setProfileDraft(d=>({...d,avatar:a}))}
                  style={{ width:44, height:44, borderRadius:"50%", border:`2px solid ${profileDraft.avatar===a?"#7B61FF":T.border}`, background:profileDraft.avatar===a?"rgba(123,97,255,0.18)":T.surface, fontSize:22, cursor:"pointer", transition:"all 0.15s" }}>
                  {a}
                </button>
              ))}
            </div>
            <EditInput label="Nombre" value={profileDraft.name}  onChange={v=>setProfileDraft(d=>({...d,name:v}))}  T={T}/>
            <EditInput label="Email"  value={profileDraft.email} onChange={v=>setProfileDraft(d=>({...d,email:v}))} T={T}/>
            <div style={{ display:"flex", gap:10, marginTop:4 }}>
              <button onClick={()=>setEditingProfile(false)} style={{ flex:1, padding:"12px", borderRadius:12, border:`1px solid ${T.border}`, background:T.surface, color:T.text, cursor:"pointer", fontWeight:700, fontSize:14, transition:"all 0.2s" }}>Cancelar</button>
              <button onClick={saveProfile} style={{ flex:2, padding:"12px", borderRadius:12, border:"none", background:"linear-gradient(135deg,#7B61FF,#00D4AA)", color:"#fff", cursor:"pointer", fontWeight:700, fontSize:14 }}>Guardar cambios</button>
            </div>
          </div>
        )}
      </div>

      {/* ── Stats tiles ── */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:16 }}>
        <StatTile label="Movimientos" value={`${totalTxns}`}     T={T}/>
        <StatTile label="Ahorro total" value={fmt(totalSaved)}   color={totalSaved>=0?"#00D4AA":"#FF6B6B"} T={T}/>
      </div>

      {/* ── Budget tracker ── */}
      <div style={{ background:T.surface, borderRadius:18, padding:18, border:`1px solid ${T.border}`, marginBottom:16, transition:"all 0.35s" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
          <div>
            <p style={{ margin:0, fontSize:14, fontWeight:700, color:T.text }}>Presupuesto mensual</p>
            <p style={{ margin:"3px 0 0", fontSize:12, color:T.textSub }}>{fmt(totalExpense)} gastado de {fmt(monthlyBudget)}</p>
          </div>
          <span style={{ fontSize:14, fontWeight:800, color:budgetOk?"#00D4AA":"#FF6B6B" }}>{budgetPct}%</span>
        </div>
        <div style={{ height:8, background:T.border, borderRadius:4, overflow:"hidden", marginBottom:14 }}>
          <div style={{ height:"100%", width:`${budgetPct}%`, background:budgetOk?"linear-gradient(90deg,#00D4AA,#7B61FF)":"linear-gradient(90deg,#FFB347,#FF6B6B)", borderRadius:4, transition:"width 0.7s ease" }}/>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <span style={{ fontSize:12, color:T.textSub, fontWeight:600, flexShrink:0 }}>Límite:</span>
          <input type="number" value={monthlyBudget} onChange={e=>setMonthlyBudget(Number(e.target.value))}
            style={{ flex:1, background:T.input, border:`1px solid ${T.border}`, borderRadius:8, padding:"7px 10px", fontSize:13, fontWeight:700, color:T.text, fontFamily:"'DM Mono',monospace", outline:"none", transition:"all 0.2s" }}/>
        </div>
      </div>

      {/* ── Preferences ── */}
      <SectionCard title="Preferencias" T={T}>
        <SettingRow label="Modo oscuro" icon="🌙" desc={darkMode?"Tema oscuro activo":"Tema claro activo"} T={T} last={false}>
          <Toggle value={darkMode} onChange={setDarkMode}/>
        </SettingRow>

        <Divider T={T}/>

        <SettingRow label="Moneda" icon="💱" desc={CURRENCIES.find(c=>c.code===currency)?.label} T={T} last={false}>
          <select value={currency} onChange={e=>setCurrency(e.target.value)}
            style={{ background:T.input, border:`1px solid ${T.border}`, borderRadius:8, padding:"6px 10px", fontSize:13, fontWeight:700, color:T.text, outline:"none", cursor:"pointer", colorScheme:T.colorScheme }}>
            {CURRENCIES.map(c=><option key={c.code} value={c.code}>{c.code}</option>)}
          </select>
        </SettingRow>

        <Divider T={T}/>

        <SettingRow label="Notificaciones" icon="🔔" desc="Recordatorios de registro diario" T={T} last={false}>
          <Toggle value={notifications} onChange={setNotifications}/>
        </SettingRow>

        <Divider T={T}/>

        <SettingRow label="Alerta de presupuesto" icon="⚠️" desc="Aviso al superar el 80%" T={T} last>
          <Toggle value={budgetAlert} onChange={setBudgetAlert}/>
        </SettingRow>
      </SectionCard>

      {/* ── Account ── */}
      <SectionCard title="Cuenta" T={T} style={{ marginTop:16 }}>
        <ActionRow label="Exportar datos"     icon="📤" T={T} onPress={()=>showToast("📤 Exportando datos…")}/>
        <Divider T={T}/>
        <ActionRow label="Limpiar historial"  icon="🗑️" T={T} onPress={()=>showToast("🗑️ Historial limpiado")} danger/>
        <Divider T={T}/>
        <ActionRow label="Cerrar sesión"      icon="🚪" T={T} onPress={()=>showToast("👋 Hasta pronto")} danger/>
      </SectionCard>

      <p style={{ textAlign:"center", margin:"24px 0 0", fontSize:12, color:T.textMuted, fontWeight:500 }}>Finanzas App v1.0 · Hecho con ♥</p>
    </div>
  );
}

// ─── Reusable components ──────────────────────────────────────────────────────
function Btn({ onClick, T, children, style={} }) {
  return (
    <button onClick={onClick} style={{ background:T.surface, border:`1px solid ${T.border}`, color:T.text, width:36, height:36, borderRadius:10, cursor:"pointer", fontSize:18, display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.2s", ...style }}>
      {children}
    </button>
  );
}

function FieldLabel({ text, T }) {
  return <label style={{ fontSize:11, color:T.textSub, fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", display:"block", marginBottom:10 }}>{text}</label>;
}

function EditInput({ label, value, onChange, T }) {
  return (
    <div style={{ marginBottom:12 }}>
      <FieldLabel text={label} T={T}/>
      <input type="text" value={value} onChange={e=>onChange(e.target.value)}
        style={{ width:"100%", background:T.input, border:`2px solid ${T.border}`, borderRadius:12, padding:"12px 14px", fontSize:15, color:T.text, fontFamily:"'DM Sans',sans-serif", boxSizing:"border-box", outline:"none", transition:"border-color 0.2s, background 0.35s" }}
        onFocus={e=>e.target.style.borderColor=T.borderFocus} onBlur={e=>e.target.style.borderColor=T.border}/>
    </div>
  );
}

function StatTile({ label, value, color, T }) {
  return (
    <div style={{ background:T.surface, borderRadius:16, padding:16, border:`1px solid ${T.border}`, textAlign:"center", transition:"all 0.35s" }}>
      <p style={{ margin:"0 0 6px", fontSize:11, color:T.textSub, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.06em" }}>{label}</p>
      <p style={{ margin:0, fontSize:19, fontWeight:800, color:color||T.text, fontFamily:"'DM Mono',monospace" }}>{value}</p>
    </div>
  );
}

function SectionCard({ title, T, children }) {
  return (
    <div style={{ background:T.surface, borderRadius:18, border:`1px solid ${T.border}`, overflow:"hidden", marginBottom:0, transition:"all 0.35s" }}>
      <p style={{ margin:0, padding:"14px 18px 8px", fontSize:11, color:T.textSub, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.08em" }}>{title}</p>
      {children}
    </div>
  );
}

function SettingRow({ label, icon, desc, T, children }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:14, padding:"13px 18px" }}>
      <span style={{ fontSize:21, flexShrink:0 }}>{icon}</span>
      <div style={{ flex:1 }}>
        <p style={{ margin:0, fontSize:14, fontWeight:600, color:T.text }}>{label}</p>
        {desc && <p style={{ margin:"2px 0 0", fontSize:12, color:T.textSub }}>{desc}</p>}
      </div>
      {children}
    </div>
  );
}

function ActionRow({ label, icon, T, onPress, danger }) {
  const [hov, setHov] = useState(false);
  return (
    <button onClick={onPress} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{ display:"flex", alignItems:"center", gap:14, width:"100%", padding:"14px 18px", background:hov?T.surfaceHover:"transparent", border:"none", cursor:"pointer", textAlign:"left", transition:"background 0.15s" }}>
      <span style={{ fontSize:20 }}>{icon}</span>
      <span style={{ fontSize:14, fontWeight:600, color:danger?"#FF6B6B":T.text }}>{label}</span>
    </button>
  );
}

function Divider({ T }) {
  return <div style={{ height:1, background:T.border, margin:"0 18px" }}/>;
}

function Toggle({ value, onChange }) {
  return (
    <button onClick={()=>onChange(!value)}
      style={{ width:50, height:28, borderRadius:14, border:"none", cursor:"pointer", background:value?"#00D4AA":"rgba(150,150,160,0.3)", position:"relative", transition:"background 0.25s", flexShrink:0 }}>
      <div style={{ position:"absolute", top:3, left:value?24:3, width:22, height:22, borderRadius:"50%", background:"#fff", transition:"left 0.25s", boxShadow:"0 2px 6px rgba(0,0,0,0.25)" }}/>
    </button>
  );
}

// ─── Icons ────────────────────────────────────────────────────────────────────
function HomeIcon()   { return <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>; }
function PlusIcon()   { return <svg width="25" height="25" viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>; }
function ChartIcon()  { return <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M5 9.2h3V19H5V9.2zM10.6 5h2.8v14h-2.8V5zm5.6 8H19v6h-2.8v-6z"/></svg>; }
function PersonIcon() { return <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/></svg>; }
