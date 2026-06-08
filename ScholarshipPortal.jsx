import { useState } from "react";

/* ── SCHOLARSHIP RULES ─────────────────────────────────────────────────── */
const SCHOLARSHIPS = [
  {
    id: 1,
    name: "Merit Scholarship",
    check: (d) => {
      const pass = [], fail = [];
      d.cgpa >= 8.0  ? pass.push("CGPA is 8.0 or above")          : fail.push(`CGPA is ${d.cgpa} — required 8.0 or above`);
      d.att  >= 75   ? pass.push("Attendance is 75% or above")     : fail.push(`Attendance is ${d.att}% — required 75% or above`);
      d.backlogs===0 ? pass.push("No active backlogs")             : fail.push(`Has ${d.backlogs} backlog(s) — none allowed`);
      return { eligible: fail.length === 0, pass, fail };
    },
  },
  {
    id: 2,
    name: "First Graduate Scholarship",
    check: (d) => {
      const pass = [], fail = [];
      d.firstGrad    ? pass.push("Student is a first-generation graduate") : fail.push("Not a first-generation graduate");
      d.income<=250000? pass.push("Family income is below ₹2,50,000")       : fail.push(`Family income ₹${d.income.toLocaleString()} — limit is ₹2,50,000`);
      d.att >= 75    ? pass.push("Attendance is 75% or above")              : fail.push(`Attendance is ${d.att}% — required 75% or above`);
      return { eligible: fail.length === 0, pass, fail };
    },
  },
  {
    id: 3,
    name: "BC / MBC Scholarship",
    check: (d) => {
      const pass = [], fail = [];
      ["BC","MBC"].includes(d.community) ? pass.push(`Community category is ${d.community}`) : fail.push(`Community is ${d.community} — required BC or MBC`);
      d.income<=300000 ? pass.push("Family income is below ₹3,00,000")      : fail.push(`Family income ₹${d.income.toLocaleString()} — limit is ₹3,00,000`);
      d.cgpa >= 6.0    ? pass.push("CGPA is 6.0 or above")                  : fail.push(`CGPA is ${d.cgpa} — required 6.0 or above`);
      return { eligible: fail.length === 0, pass, fail };
    },
  },
  {
    id: 4,
    name: "SC / ST Scholarship",
    check: (d) => {
      const pass = [], fail = [];
      ["SC","ST"].includes(d.community) ? pass.push(`Community category is ${d.community}`) : fail.push(`Community is ${d.community} — required SC or ST`);
      d.income<=400000 ? pass.push("Family income is below ₹4,00,000")      : fail.push(`Family income ₹${d.income.toLocaleString()} — limit is ₹4,00,000`);
      d.cgpa >= 5.5    ? pass.push("CGPA is 5.5 or above")                  : fail.push(`CGPA is ${d.cgpa} — required 5.5 or above`);
      d.att >= 70      ? pass.push("Attendance is 70% or above")            : fail.push(`Attendance is ${d.att}% — required 70% or above`);
      return { eligible: fail.length === 0, pass, fail };
    },
  },
  {
    id: 5,
    name: "Sports Scholarship",
    check: (d) => {
      const pass = [], fail = [];
      d.sports    ? pass.push("Student is under sports quota")    : fail.push("Student is not under sports quota");
      d.cgpa>=5.0 ? pass.push("CGPA is 5.0 or above")            : fail.push(`CGPA is ${d.cgpa} — required 5.0 or above`);
      d.att>=70   ? pass.push("Attendance is 70% or above")      : fail.push(`Attendance is ${d.att}% — required 70% or above`);
      return { eligible: fail.length === 0, pass, fail };
    },
  },
  {
    id: 6,
    name: "Minority Scholarship",
    check: (d) => {
      const pass = [], fail = [];
      ["BC","MBC","SC","ST"].includes(d.community) ? pass.push(`Community is ${d.community} (eligible minority category)`) : fail.push(`Community ${d.community} is not a minority category`);
      d.income<=200000 ? pass.push("Family income is below ₹2,00,000")    : fail.push(`Family income ₹${d.income.toLocaleString()} — limit is ₹2,00,000`);
      d.cgpa >= 6.0    ? pass.push("CGPA is 6.0 or above")                : fail.push(`CGPA is ${d.cgpa} — required 6.0 or above`);
      return { eligible: fail.length === 0, pass, fail };
    },
  },
];

/* ── MOCK RECORDS (simulates DB) ────────────────────────────────────────── */
const mockRecords = [
  { id:1, name:"Ramesh Kumar",   reg:"CS2021001", dept:"CSE",  year:"III",  cgpa:8.7, att:91, backlogs:0, income:180000, community:"BC",  eligible:"Merit Scholarship, BC/MBC Scholarship", date:"2024-11-10 09:14" },
  { id:2, name:"Priya Selvam",   reg:"ECE2022034", dept:"ECE", year:"II",   cgpa:7.1, att:80, backlogs:1, income:310000, community:"SC",  eligible:"SC/ST Scholarship",                       date:"2024-11-11 11:22" },
  { id:3, name:"Arjun Mohan",    reg:"MECH2020012",dept:"MECH",year:"IV",   cgpa:6.4, att:74, backlogs:2, income:270000, community:"MBC", eligible:"BC/MBC Scholarship",                      date:"2024-11-12 14:05" },
  { id:4, name:"Divya Nair",     reg:"IT2023078",  dept:"IT",  year:"I",    cgpa:9.1, att:95, backlogs:0, income:420000, community:"OC",  eligible:"Merit Scholarship",                       date:"2024-11-13 10:30" },
];

/* ── STYLES ─────────────────────────────────────────────────────────────── */
const S = {
  wrap:   { fontFamily:"'Segoe UI', Tahoma, Geneva, Verdana, sans-serif", background:"#f4f6f9", minHeight:"100vh", color:"#1a1a2e" },
  header: { background:"#1a3a6b", color:"#fff", padding:"0 32px", display:"flex", alignItems:"center", justifyContent:"space-between", height:64, boxShadow:"0 2px 8px rgba(0,0,0,.25)" },
  hTitle: { fontSize:20, fontWeight:700, letterSpacing:.5, margin:0 },
  hSub:   { fontSize:12, opacity:.75, margin:0, marginTop:2 },
  nav:    { display:"flex", gap:4 },
  navBtn: (active) => ({
    background: active ? "rgba(255,255,255,.2)" : "transparent",
    color:"#fff", border: active ? "1px solid rgba(255,255,255,.4)" : "1px solid transparent",
    borderRadius:5, padding:"7px 16px", cursor:"pointer", fontSize:13, fontWeight: active?700:400,
  }),
  main:   { maxWidth:820, margin:"32px auto", padding:"0 16px" },
  card:   { background:"#fff", border:"1px solid #dde3ed", borderRadius:8, padding:24, marginBottom:20, boxShadow:"0 1px 4px rgba(0,0,0,.06)" },
  cardH:  { fontSize:16, fontWeight:700, color:"#1a3a6b", borderBottom:"2px solid #e8edf4", paddingBottom:10, marginBottom:18, marginTop:0 },
  grid2:  { display:"grid", gridTemplateColumns:"1fr 1fr", gap:"14px 20px" },
  grid3:  { display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"14px 20px" },
  label:  { fontSize:13, fontWeight:600, color:"#444", display:"block", marginBottom:5 },
  req:    { color:"#c0392b", marginLeft:2 },
  input:  (err) => ({
    width:"100%", padding:"9px 11px", border:`1.5px solid ${err?"#c0392b":"#c8d0de"}`,
    borderRadius:5, fontSize:14, color:"#1a1a2e", background:"#fff", outline:"none",
    boxSizing:"border-box",
  }),
  select: (err) => ({
    width:"100%", padding:"9px 11px", border:`1.5px solid ${err?"#c0392b":"#c8d0de"}`,
    borderRadius:5, fontSize:14, color:"#1a1a2e", background:"#fff", boxSizing:"border-box",
  }),
  errMsg: { fontSize:12, color:"#c0392b", marginTop:3 },
  row:    { display:"flex", gap:24 },
  radioG: { display:"flex", gap:16, paddingTop:4 },
  radioL: { display:"flex", alignItems:"center", gap:6, fontSize:14, cursor:"pointer" },
  btn:    { background:"#1a3a6b", color:"#fff", border:"none", borderRadius:6, padding:"12px 32px", fontSize:15, fontWeight:700, cursor:"pointer", marginTop:8 },
  btnSm:  { background:"#1a3a6b", color:"#fff", border:"none", borderRadius:5, padding:"7px 16px", fontSize:13, fontWeight:600, cursor:"pointer" },
  btnOut: { background:"#fff", color:"#1a3a6b", border:"1.5px solid #1a3a6b", borderRadius:5, padding:"7px 16px", fontSize:13, fontWeight:600, cursor:"pointer" },
  reset:  { background:"#fff", color:"#555", border:"1.5px solid #bbb", borderRadius:6, padding:"12px 24px", fontSize:14, cursor:"pointer", marginTop:8, marginLeft:12 },
  // Result styles
  rCard:  (elig) => ({
    background:"#fff", border:`1.5px solid ${elig?"#27ae60":"#e74c3c"}`, borderRadius:8,
    marginBottom:14, overflow:"hidden",
  }),
  rHead:  (elig) => ({
    background: elig?"#eafaf1":"#fdf3f2", padding:"12px 18px",
    display:"flex", justifyContent:"space-between", alignItems:"center",
  }),
  rName:  { fontSize:15, fontWeight:700, color:"#1a1a2e" },
  badge:  (elig) => ({
    background: elig?"#27ae60":"#e74c3c", color:"#fff",
    padding:"3px 12px", borderRadius:12, fontSize:12, fontWeight:700,
  }),
  rBody:  { padding:"12px 18px" },
  rItem:  (ok) => ({ fontSize:13, color: ok?"#1e7e34":"#c0392b", display:"flex", gap:6, alignItems:"flex-start", marginBottom:4 }),
  // Table
  tbl:    { width:"100%", borderCollapse:"collapse", fontSize:13 },
  th:     { background:"#1a3a6b", color:"#fff", padding:"9px 12px", textAlign:"left", fontWeight:600 },
  td:     (i) => ({ padding:"8px 12px", borderBottom:"1px solid #e8edf4", background: i%2===0?"#fff":"#f8fafc" }),
  // Info box
  info:   { background:"#eef4ff", border:"1px solid #b8d0f5", borderRadius:6, padding:"10px 14px", fontSize:13, color:"#1a3a6b", marginBottom:16 },
};

/* ── HELPERS ─────────────────────────────────────────────────────────────── */
const EMPTY = { name:"", reg:"", dept:"", year:"", cgpa:"", att:"", backlogs:"", income:"", community:"", firstGrad:"", sports:"", extra:"" };

function validate(f) {
  const e = {};
  if (!f.name.trim())          e.name     = "Student name is required";
  if (!f.reg.trim())           e.reg      = "Register number is required";
  if (!f.dept.trim())          e.dept     = "Department is required";
  if (!f.year)                 e.year     = "Year of study is required";
  if (f.cgpa === "" || isNaN(f.cgpa) || +f.cgpa<0 || +f.cgpa>10) e.cgpa = "Enter a valid CGPA (0.0 – 10.0)";
  if (f.att  === "" || isNaN(f.att)  || +f.att<0  || +f.att>100) e.att  = "Enter attendance between 0 – 100";
  if (f.backlogs === "" || isNaN(f.backlogs) || +f.backlogs<0)   e.backlogs = "Enter 0 or number of backlogs";
  if (f.income === "" || isNaN(f.income) || +f.income<0)         e.income = "Enter annual family income in ₹";
  if (!f.community)            e.community = "Select community category";
  if (!f.firstGrad)            e.firstGrad = "Select Yes or No";
  if (!f.sports)               e.sports    = "Select Yes or No";
  if (!f.extra)                e.extra     = "Select Yes or No";
  return e;
}

function now() {
  return new Date().toLocaleString("en-IN", { hour12:false }).replace(",","");
}

/* ── COMPONENTS ──────────────────────────────────────────────────────────── */
function Field({ label, req, error, children }) {
  return (
    <div>
      <label style={S.label}>{label}{req && <span style={S.req}> *</span>}</label>
      {children}
      {error && <div style={S.errMsg}>⚠ {error}</div>}
    </div>
  );
}

function Radio({ name, value, checked, onChange, label }) {
  return (
    <label style={S.radioL}>
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} /> {label}
    </label>
  );
}

/* ── PAGES ───────────────────────────────────────────────────────────────── */

function FormPage({ onResult, records, setRecords }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleCheck = () => {
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length) return;

    const d = {
      name:      form.name.trim(),
      reg:       form.reg.trim().toUpperCase(),
      dept:      form.dept.trim().toUpperCase(),
      year:      form.year,
      cgpa:      parseFloat(form.cgpa),
      att:       parseFloat(form.att),
      backlogs:  parseInt(form.backlogs),
      income:    parseInt(form.income),
      community: form.community,
      firstGrad: form.firstGrad === "yes",
      sports:    form.sports    === "yes",
      extra:     form.extra     === "yes",
    };

    const results = SCHOLARSHIPS.map(s => ({ ...s, result: s.check(d) }));
    const eligNames = results.filter(r => r.result.eligible).map(r => r.name).join(", ") || "None";

    const record = {
      id:        records.length + 1,
      name:      d.name,
      reg:       d.reg,
      dept:      d.dept,
      year:      d.year,
      cgpa:      d.cgpa,
      att:       d.att,
      backlogs:  d.backlogs,
      income:    d.income,
      community: d.community,
      eligible:  eligNames,
      date:      now(),
    };
    setRecords([record, ...records]);
    setSubmitted(true);
    onResult({ student: d, results, record });
  };

  const handleReset = () => { setForm(EMPTY); setErrors({}); setSubmitted(false); };

  return (
    <div>
      <div style={S.info}>
        📋 Fill in all the required fields below and click <strong>"Check Scholarship Eligibility"</strong> to see matching scholarships. Your result will be saved automatically.
      </div>

      {/* Personal Details */}
      <div style={S.card}>
        <h3 style={S.cardH}>Personal Details</h3>
        <div style={S.grid2}>
          <Field label="Student Name" req error={errors.name}>
            <input style={S.input(errors.name)} value={form.name} onChange={set("name")} placeholder="e.g. Ramesh Kumar" />
          </Field>
          <Field label="Register Number" req error={errors.reg}>
            <input style={S.input(errors.reg)} value={form.reg} onChange={set("reg")} placeholder="e.g. CS2021045" />
          </Field>
          <Field label="Department" req error={errors.dept}>
            <input style={S.input(errors.dept)} value={form.dept} onChange={set("dept")} placeholder="e.g. Computer Science" />
          </Field>
          <Field label="Year of Study" req error={errors.year}>
            <select style={S.select(errors.year)} value={form.year} onChange={set("year")}>
              <option value="">-- Select Year --</option>
              <option value="I">I Year</option>
              <option value="II">II Year</option>
              <option value="III">III Year</option>
              <option value="IV">IV Year</option>
            </select>
          </Field>
        </div>
      </div>

      {/* Academic Details */}
      <div style={S.card}>
        <h3 style={S.cardH}>Academic Details</h3>
        <div style={S.grid3}>
          <Field label="CGPA (0.0 – 10.0)" req error={errors.cgpa}>
            <input type="number" min="0" max="10" step="0.01" style={S.input(errors.cgpa)} value={form.cgpa} onChange={set("cgpa")} placeholder="e.g. 8.5" />
          </Field>
          <Field label="Attendance (%)" req error={errors.att}>
            <input type="number" min="0" max="100" step="0.1" style={S.input(errors.att)} value={form.att} onChange={set("att")} placeholder="e.g. 85" />
          </Field>
          <Field label="Number of Backlogs" req error={errors.backlogs}>
            <input type="number" min="0" style={S.input(errors.backlogs)} value={form.backlogs} onChange={set("backlogs")} placeholder="e.g. 0" />
          </Field>
        </div>
      </div>

      {/* Financial & Category */}
      <div style={S.card}>
        <h3 style={S.cardH}>Financial & Category Details</h3>
        <div style={S.grid2}>
          <Field label="Annual Family Income (₹)" req error={errors.income}>
            <input type="number" min="0" style={S.input(errors.income)} value={form.income} onChange={set("income")} placeholder="e.g. 250000" />
          </Field>
          <Field label="Community Category" req error={errors.community}>
            <select style={S.select(errors.community)} value={form.community} onChange={set("community")}>
              <option value="">-- Select Community --</option>
              <option value="OC">OC (Other Caste)</option>
              <option value="BC">BC (Backward Class)</option>
              <option value="MBC">MBC (Most Backward Class)</option>
              <option value="SC">SC (Scheduled Caste)</option>
              <option value="ST">ST (Scheduled Tribe)</option>
            </select>
          </Field>
        </div>
      </div>

      {/* Additional Details */}
      <div style={S.card}>
        <h3 style={S.cardH}>Additional Details</h3>
        <div style={S.grid3}>
          <Field label="First Generation Graduate?" req error={errors.firstGrad}>
            <div style={S.radioG}>
              <Radio name="firstGrad" value="yes" checked={form.firstGrad==="yes"} onChange={set("firstGrad")} label="Yes" />
              <Radio name="firstGrad" value="no"  checked={form.firstGrad==="no"}  onChange={set("firstGrad")} label="No"  />
            </div>
          </Field>
          <Field label="Under Sports Quota?" req error={errors.sports}>
            <div style={S.radioG}>
              <Radio name="sports" value="yes" checked={form.sports==="yes"} onChange={set("sports")} label="Yes" />
              <Radio name="sports" value="no"  checked={form.sports==="no"}  onChange={set("sports")} label="No"  />
            </div>
          </Field>
          <Field label="Extracurricular Participation?" req error={errors.extra}>
            <div style={S.radioG}>
              <Radio name="extra" value="yes" checked={form.extra==="yes"} onChange={set("extra")} label="Yes" />
              <Radio name="extra" value="no"  checked={form.extra==="no"}  onChange={set("extra")} label="No"  />
            </div>
          </Field>
        </div>
      </div>

      {Object.keys(errors).length > 0 && (
        <div style={{ background:"#fdf3f2", border:"1px solid #e74c3c", borderRadius:6, padding:"10px 14px", fontSize:13, color:"#c0392b", marginBottom:16 }}>
          ⚠ Please fix the highlighted errors before checking eligibility.
        </div>
      )}

      <div>
        <button style={S.btn} onClick={handleCheck}>Check Scholarship Eligibility</button>
        <button style={S.reset} onClick={handleReset}>Reset Form</button>
      </div>
    </div>
  );
}

function ResultPage({ data, onBack }) {
  const { student: d, results, record } = data;
  const eligible = results.filter(r => r.result.eligible);
  const notEligible = results.filter(r => !r.result.eligible);

  return (
    <div>
      {/* Summary banner */}
      <div style={{ ...S.card, background: eligible.length > 0 ? "#eafaf1" : "#fdf3f2", borderColor: eligible.length > 0 ? "#27ae60" : "#e74c3c" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:12 }}>
          <div>
            <div style={{ fontSize:18, fontWeight:700, color:"#1a1a2e", marginBottom:4 }}>Eligibility Result for {d.name}</div>
            <div style={{ fontSize:13, color:"#555" }}>{d.reg} &nbsp;|&nbsp; {d.dept} &nbsp;|&nbsp; {d.year} Year &nbsp;|&nbsp; Checked on {record.date}</div>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontSize:22, fontWeight:800, color: eligible.length > 0 ? "#27ae60" : "#e74c3c" }}>
              {eligible.length > 0 ? `✓ Eligible for ${eligible.length} Scholarship${eligible.length > 1 ? "s" : ""}` : "✗ Not Eligible for Any Scholarship"}
            </div>
          </div>
        </div>
      </div>

      {/* Student summary */}
      <div style={S.card}>
        <h3 style={S.cardH}>Submitted Details</h3>
        <div style={{ display:"flex", flexWrap:"wrap", gap:"8px 24px", fontSize:13 }}>
          {[
            ["CGPA", d.cgpa], ["Attendance", `${d.att}%`], ["Backlogs", d.backlogs],
            ["Family Income", `₹${d.income.toLocaleString()}`], ["Community", d.community],
            ["First Graduate", d.firstGrad?"Yes":"No"], ["Sports Quota", d.sports?"Yes":"No"], ["Extracurricular", d.extra?"Yes":"No"],
          ].map(([k,v]) => (
            <div key={k} style={{ minWidth:160 }}>
              <span style={{ color:"#888" }}>{k}: </span><strong>{v}</strong>
            </div>
          ))}
        </div>
      </div>

      {/* Eligible scholarships */}
      {eligible.length > 0 && (
        <div>
          <h3 style={{ fontSize:15, fontWeight:700, color:"#27ae60", marginBottom:10 }}>✓ Eligible Scholarships ({eligible.length})</h3>
          {eligible.map(s => (
            <div key={s.id} style={S.rCard(true)}>
              <div style={S.rHead(true)}>
                <div style={S.rName}>{s.name}</div>
                <div style={S.badge(true)}>ELIGIBLE</div>
              </div>
              <div style={S.rBody}>
                {s.result.pass.map((p,i) => (
                  <div key={i} style={S.rItem(true)}><span>✓</span><span>{p}</span></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Not eligible scholarships */}
      <div style={{ marginTop: eligible.length > 0 ? 8 : 0 }}>
        <h3 style={{ fontSize:15, fontWeight:700, color:"#e74c3c", marginBottom:10 }}>✗ Not Eligible ({notEligible.length})</h3>
        {notEligible.map(s => (
          <div key={s.id} style={S.rCard(false)}>
            <div style={S.rHead(false)}>
              <div style={S.rName}>{s.name}</div>
              <div style={S.badge(false)}>NOT ELIGIBLE</div>
            </div>
            <div style={S.rBody}>
              {s.result.pass.map((p,i) => (
                <div key={i} style={S.rItem(true)}><span>✓</span><span>{p}</span></div>
              ))}
              {s.result.fail.map((p,i) => (
                <div key={i} style={S.rItem(false)}><span>✗</span><span>{p}</span></div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop:8 }}>
        <div style={{ fontSize:13, color:"#27ae60", marginBottom:12 }}>
          ✔ This result has been saved automatically to the database.
        </div>
        <button style={S.btn} onClick={onBack}>← Check Another Student</button>
      </div>
    </div>
  );
}

function AdminPage({ records, setRecords }) {
  const [loggedIn, setLoggedIn] = useState(false);
  const [creds, setCreds] = useState({ user:"", pass:"" });
  const [loginErr, setLoginErr] = useState("");
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [view, setView] = useState("records"); // records | scholarships

  // Scholarship criteria state (editable)
  const [criteria, setCriteria] = useState([
    { id:1, name:"Merit Scholarship",          cgpa:8.0,  income:"—",    attendance:75, backlogs:0,  community:"ALL",  firstGrad:"—",  sports:"—"   },
    { id:2, name:"First Graduate Scholarship", cgpa:"—",  income:250000, attendance:75, backlogs:"—",community:"ALL",  firstGrad:"Yes",sports:"—"   },
    { id:3, name:"BC / MBC Scholarship",       cgpa:6.0,  income:300000, attendance:"—",backlogs:"—",community:"BC/MBC",firstGrad:"—", sports:"—"   },
    { id:4, name:"SC / ST Scholarship",        cgpa:5.5,  income:400000, attendance:70, backlogs:"—",community:"SC/ST",firstGrad:"—",  sports:"—"   },
    { id:5, name:"Sports Scholarship",         cgpa:5.0,  income:"—",    attendance:70, backlogs:"—",community:"ALL",  firstGrad:"—",  sports:"Yes" },
    { id:6, name:"Minority Scholarship",       cgpa:6.0,  income:200000, attendance:"—",backlogs:"—",community:"Minority",firstGrad:"—",sports:"—"  },
  ]);

  const login = () => {
    if (creds.user === "admin" && creds.pass === "admin123") { setLoggedIn(true); setLoginErr(""); }
    else setLoginErr("Invalid credentials. (Hint: admin / admin123)");
  };

  if (!loggedIn) return (
    <div style={{ maxWidth:380, margin:"40px auto" }}>
      <div style={S.card}>
        <h3 style={S.cardH}>Admin Login</h3>
        <Field label="Username" req>
          <input style={S.input(false)} value={creds.user} onChange={e=>setCreds({...creds,user:e.target.value})} placeholder="admin" />
        </Field>
        <div style={{ marginTop:14 }}>
          <Field label="Password" req>
            <input type="password" style={S.input(false)} value={creds.pass} onChange={e=>setCreds({...creds,pass:e.target.value})} placeholder="admin123" />
          </Field>
        </div>
        {loginErr && <div style={{ ...S.errMsg, marginTop:8 }}>⚠ {loginErr}</div>}
        <button style={{ ...S.btn, width:"100%", marginTop:18 }} onClick={login}>Login</button>
      </div>
    </div>
  );

  const allRecords = [...mockRecords, ...records];
  const depts = [...new Set(allRecords.map(r => r.dept))];
  const filtered = allRecords.filter(r =>
    (r.name.toLowerCase().includes(search.toLowerCase()) || r.reg.toLowerCase().includes(search.toLowerCase())) &&
    (!deptFilter || r.dept === deptFilter)
  );

  const deleteRecord = (id) => {
    if (window.confirm("Delete this record?")) setRecords(records.filter(r => r.id !== id));
  };

  // Simulate CSV export
  const exportCSV = () => {
    const header = ["Name","Reg No","Department","Year","CGPA","Attendance","Backlogs","Income","Community","Eligible Scholarships","Date Checked"];
    const rows = allRecords.map(r =>
      [r.name, r.reg, r.dept, r.year, r.cgpa, r.att, r.backlogs, r.income, r.community, `"${r.eligible}"`, r.date].join(",")
    );
    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type:"text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "Student_Eligibility_Report.csv"; a.click();
  };

  return (
    <div>
      <div style={{ display:"flex", gap:8, marginBottom:16 }}>
        <button style={view==="records"?S.btnSm:S.btnOut} onClick={()=>setView("records")}>Student Records</button>
        <button style={view==="scholarships"?S.btnSm:S.btnOut} onClick={()=>setView("scholarships")}>Scholarship Criteria</button>
        <button style={{ ...S.btnOut, marginLeft:"auto" }} onClick={()=>setLoggedIn(false)}>Logout</button>
      </div>

      {view === "records" && (
        <div>
          <div style={{ display:"flex", gap:10, marginBottom:14, flexWrap:"wrap" }}>
            <input style={{ ...S.input(false), width:220 }} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name or reg no…" />
            <select style={{ ...S.select(false), width:180 }} value={deptFilter} onChange={e=>setDeptFilter(e.target.value)}>
              <option value="">All Departments</option>
              {depts.map(d=><option key={d}>{d}</option>)}
            </select>
            <button style={S.btnSm} onClick={exportCSV}>⬇ Export to Excel (.csv)</button>
          </div>

          <div style={{ ...S.card, padding:0, overflowX:"auto" }}>
            <table style={S.tbl}>
              <thead>
                <tr>
                  {["#","Name","Reg No","Dept","Year","CGPA","Attend","Income","Community","Eligible For","Date","Action"].map(h=>(
                    <th key={h} style={S.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={12} style={{ ...S.td(0), textAlign:"center", color:"#888" }}>No records found.</td></tr>
                ) : filtered.map((r,i) => (
                  <tr key={r.id}>
                    <td style={S.td(i)}>{i+1}</td>
                    <td style={S.td(i)}><strong>{r.name}</strong></td>
                    <td style={S.td(i)}>{r.reg}</td>
                    <td style={S.td(i)}>{r.dept}</td>
                    <td style={S.td(i)}>{r.year}</td>
                    <td style={S.td(i)}>{r.cgpa}</td>
                    <td style={S.td(i)}>{r.att}%</td>
                    <td style={S.td(i)}>₹{Number(r.income).toLocaleString()}</td>
                    <td style={S.td(i)}>{r.community}</td>
                    <td style={{ ...S.td(i), fontSize:12, maxWidth:200 }}>
                      {r.eligible.split(", ").map((e,j)=>(
                        <span key={j} style={{ display:"inline-block", background: e==="None"?"#fdf3f2":"#eafaf1", color: e==="None"?"#c0392b":"#1e7e34", border:`1px solid ${e==="None"?"#e74c3c":"#27ae60"}`, borderRadius:3, padding:"1px 6px", marginRight:3, marginBottom:2, fontSize:11 }}>{e}</span>
                      ))}
                    </td>
                    <td style={{ ...S.td(i), fontSize:11, whiteSpace:"nowrap" }}>{r.date}</td>
                    <td style={S.td(i)}>
                      <button onClick={()=>deleteRecord(r.id)} style={{ background:"transparent", border:"1px solid #e74c3c", color:"#e74c3c", borderRadius:4, padding:"3px 8px", fontSize:11, cursor:"pointer" }}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ fontSize:12, color:"#888", marginTop:8 }}>Total records: {filtered.length}</div>
        </div>
      )}

      {view === "scholarships" && (
        <div>
          <div style={S.info}>
            📝 The criteria below are editable. In the full Java/JSP project, these are stored in the <strong>scholarships</strong> MySQL table and updated via Admin Servlet.
          </div>
          <div style={{ ...S.card, padding:0, overflowX:"auto" }}>
            <table style={S.tbl}>
              <thead>
                <tr>
                  {["Scholarship Name","Min CGPA","Max Income (₹)","Min Attendance","Max Backlogs","Community","First Grad","Sports"].map(h=>(
                    <th key={h} style={S.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {criteria.map((c,i) => (
                  <tr key={c.id}>
                    <td style={{ ...S.td(i), fontWeight:600 }}>{c.name}</td>
                    {["cgpa","income","attendance","backlogs","community","firstGrad","sports"].map(k => (
                      <td key={k} style={S.td(i)}>
                        <input style={{ border:"1px solid #ddd", borderRadius:4, padding:"4px 7px", fontSize:13, width:k==="community"?90:70 }}
                          value={c[k]} onChange={e=>setCriteria(criteria.map(x=>x.id===c.id?{...x,[k]:e.target.value}:x))} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button style={{ ...S.btn, marginTop:14 }} onClick={()=>alert("Criteria saved! (In full project, this calls UpdateScholarshipServlet.java)')}")}>
            Save Criteria
          </button>
        </div>
      )}
    </div>
  );
}

function HomePage({ onStart }) {
  return (
    <div>
      <div style={{ ...S.card, borderTop:"4px solid #1a3a6b", textAlign:"center", padding:"40px 32px" }}>
        <div style={{ fontSize:40, marginBottom:12 }}>🎓</div>
        <h2 style={{ fontSize:22, fontWeight:700, color:"#1a3a6b", marginBottom:8 }}>Fair Scholarship Eligibility Screening System</h2>
        <p style={{ fontSize:14, color:"#555", maxWidth:560, margin:"0 auto 24px", lineHeight:1.7 }}>
          This portal helps students check their eligibility for government and institutional scholarships based on academic performance, family income, and category. All checks are saved automatically and can be exported by the administrator.
        </p>
        <button style={S.btn} onClick={onStart}>Start Eligibility Check →</button>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:16, marginTop:4 }}>
        {[
          ["📋","Fill the Form","Enter your academic, financial and personal details accurately."],
          ["✅","Get Results","Instant eligibility check across all available scholarships."],
          ["💾","Auto Saved","Every check is stored in the database with date and time."],
        ].map(([icon, title, desc]) => (
          <div key={title} style={{ ...S.card, textAlign:"center", padding:"20px 16px" }}>
            <div style={{ fontSize:28, marginBottom:8 }}>{icon}</div>
            <div style={{ fontWeight:700, color:"#1a3a6b", marginBottom:6 }}>{title}</div>
            <div style={{ fontSize:13, color:"#666", lineHeight:1.6 }}>{desc}</div>
          </div>
        ))}
      </div>

      <div style={S.card}>
        <h3 style={S.cardH}>Available Scholarships</h3>
        <table style={S.tbl}>
          <thead>
            <tr>
              {["Scholarship","Min CGPA","Max Income","Min Attendance","Community"].map(h=>(
                <th key={h} style={S.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              ["Merit Scholarship","8.0","—","75%","All"],
              ["First Graduate Scholarship","—","₹2,50,000","75%","All (First Grad)"],
              ["BC / MBC Scholarship","6.0","₹3,00,000","—","BC / MBC"],
              ["SC / ST Scholarship","5.5","₹4,00,000","70%","SC / ST"],
              ["Sports Scholarship","5.0","—","70%","All (Sports Quota)"],
              ["Minority Scholarship","6.0","₹2,00,000","—","BC/MBC/SC/ST"],
            ].map((row,i)=>(
              <tr key={i}>
                {row.map((cell,j)=>(
                  <td key={j} style={{ ...S.td(i), fontWeight:j===0?600:400 }}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── MAIN APP ─────────────────────────────────────────────────────────────── */
export default function App() {
  const [page, setPage] = useState("home");  // home | form | result | admin
  const [result, setResult] = useState(null);
  const [records, setRecords] = useState([]);

  const goResult = (data) => { setResult(data); setPage("result"); };
  const goForm   = ()     => { setResult(null); setPage("form"); };

  return (
    <div style={S.wrap}>
      {/* Header */}
      <header style={S.header}>
        <div>
          <p style={S.hTitle}>Scholarship Eligibility Checker</p>
          <p style={S.hSub}>Fair Scholarship Screening Portal</p>
        </div>
        <nav style={S.nav}>
          {[["home","Home"],["form","Check Eligibility"],["admin","Admin"]].map(([id,label])=>(
            <button key={id} style={S.navBtn(page===id||( page==="result"&&id==="form"))} onClick={()=>{ if(id==="form") goForm(); else setPage(id); }}>
              {label}
            </button>
          ))}
        </nav>
      </header>

      {/* Breadcrumb */}
      <div style={{ background:"#e8edf4", padding:"7px 32px", fontSize:12, color:"#555", borderBottom:"1px solid #dde3ed" }}>
        Home {page!=="home" && <> / <span style={{ color:"#1a3a6b", fontWeight:600 }}>{page==="form"?"Check Eligibility":page==="result"?"Eligibility Result":"Admin Panel"}</span></>}
      </div>

      <main style={S.main}>
        {page === "home"   && <HomePage onStart={goForm} />}
        {page === "form"   && <FormPage onResult={goResult} records={records} setRecords={setRecords} />}
        {page === "result" && result && <ResultPage data={result} onBack={goForm} />}
        {page === "admin"  && <AdminPage records={records} setRecords={setRecords} />}
      </main>

      <footer style={{ textAlign:"center", padding:"20px 0", fontSize:12, color:"#888", borderTop:"1px solid #dde3ed", marginTop:32 }}>
        Fair Scholarship Eligibility Screening System &nbsp;|&nbsp; Java · JSP · Servlets · JDBC · MySQL · Apache Tomcat
      </footer>
    </div>
  );
}
