import { useState, useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, ReferenceLine, PieChart, Pie, Cell } from 'recharts'

/* ── Date helpers ─────────────────────────────────────────────────── */
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const YEARS  = Array.from({ length: 10 }, (_, i) => 2020 + i)
const isLeap   = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
const monthEnd = (mIdx, y) => [31, isLeap(y)?29:28, 31,30,31,30,31,31,30,31,30,31][mIdx]
const pad      = n => String(n).padStart(2,'0')

/* ── Shared styles ────────────────────────────────────────────────── */
const CARD = { background: '#111927', border: '1px solid #1c2b3a', borderRadius: 4, padding: '16px 20px' }
const LABEL = { fontSize: 9, fontWeight: 700, letterSpacing: '2.5px', textTransform: 'uppercase', color: '#3a5575' }
const SELECT_STYLE = {
  background: '#0d1117', border: '1px solid #1c2b3a', borderRadius: 3,
  color: '#4ec9f0', fontFamily: 'inherit', fontSize: 13, fontWeight: 700, fontStyle: 'italic',
  padding: '3px 28px 3px 10px', cursor: 'pointer', outline: 'none',
  appearance: 'none', WebkitAppearance: 'none',
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='9' height='5'%3E%3Cpath d='M0 0l4.5 5L9 0z' fill='%234ec9f0'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat', backgroundPosition: 'right 8px center',
}
const INP = {
  background: '#0d1117', border: '1px solid #1c2b3a', borderRadius: 3,
  color: '#b8c8d8', fontFamily: 'inherit', fontSize: 11,
  padding: '5px 8px', outline: 'none', width: '100%',
}

/* ── Top grid data ────────────────────────────────────────────────── */
const BAR_DATA = [
  { name: 'EXPENSES',      real: 7075,  budget: 10522 },
  { name: 'BILLS',         real: 4991,  budget: 7903  },
  { name: 'SAVINGS',       real: 1550,  budget: 3510  },
  { name: 'DEBTS',         real: 2850,  budget: 5187  },
  { name: 'SUBSCRIPTIONS', real: 600,   budget: 1197  },
]
const ALLOC_DATA = [
  { name: 'EXPENSES',    pct: 37.2, color: '#00d4b8' },
  { name: 'BILLS',       pct: 27.6, color: '#5b6ee8' },
  { name: 'SAVINGS',     pct: 12.4, color: '#f5c842' },
  { name: 'DEBTS',       pct: 18.3, color: '#9b7fe8' },
  { name: 'SUBSCRIPTI.', pct: 4.5,  color: '#e84474' },
]
const BILLS_DONUT = [
  { name: 'Mobile',        pct: 4.4,  color: '#00d4b8', side: 'L' },
  { name: 'Electricity',   pct: 4.8,  color: '#00c4a8', side: 'L' },
  { name: 'Rent',          pct: 8.0,  color: '#00b498', side: 'L' },
  { name: 'Water',         pct: 7.5,  color: '#00a488', side: 'L' },
  { name: 'Car Insurance', pct: 9.0,  color: '#009478', side: 'L' },
  { name: 'Landline',      pct: 19.2, color: '#4be8c8', side: 'R' },
  { name: 'Gas/Heating',   pct: 18.3, color: '#3cd8b8', side: 'R' },
  { name: 'Cable',         pct: 13.1, color: '#2cc8a8', side: 'R' },
]

/* ── Default seed data ────────────────────────────────────────────── */
const SEED = {
  income: [
    { id:'i1', source:'Paycheck John', expected: 20000, real: 10000 },
    { id:'i2', source:'Paycheck Mary', expected: 25000, real:  6451 },
  ],
  expenses: [
    { id:'e1',  sub:'Groceries',              budget:  434.50, real:  300.00 },
    { id:'e2',  sub:'Dining Out',             budget:  382.20, real:  150.00 },
    { id:'e3',  sub:'Takeaways',              budget:  228.80, real:  100.00 },
    { id:'e4',  sub:'Gas',                    budget:   79.75, real:   80.00 },
    { id:'e5',  sub:'Public Transport',       budget:   88.00, real:   40.00 },
    { id:'e6',  sub:'Ride Sharing',           budget:    0.00, real:  100.00 },
    { id:'e7',  sub:'Clothing & Accessories', budget:  559.00, real:  279.50 },
    { id:'e8',  sub:'Movies',                 budget:  536.00, real:  107.20 },
    { id:'e9',  sub:'Concerts',               budget: 1064.30, real: 1487.87 },
    { id:'e10', sub:'Events',                 budget:  165.00, real:  115.50 },
    { id:'e11', sub:'Hobbies',                budget:  269.50, real:  188.65 },
    { id:'e12', sub:'Books',                  budget: 1361.25, real: 1225.13 },
    { id:'e13', sub:'Gym Membership',         budget: 1115.50, real:  669.30 },
    { id:'e14', sub:'Sports Equipment',       budget:  561.60, real:  224.64 },
    { id:'e15', sub:'Haircuts/Salon',         budget:   94.50, real:   85.05 },
    { id:'e16', sub:'Skincare/Beauty',        budget:  114.75, real:   34.43 },
    { id:'e17', sub:'Childcare & Schooling',  budget: 1183.40, real:  828.38 },
    { id:'e18', sub:'Travel & Vacations',     budget:   93.50, real:    9.35 },
    { id:'e19', sub:'Gifts',                  budget:  777.20, real:  544.04 },
    { id:'e20', sub:'Home Décor',             budget:  667.55, real:  467.29 },
    { id:'e21', sub:'Pet Care',               budget:  146.25, real:   29.25 },
  ],
  bills: [
    { id:'b1',  sub:'Rent',                   budget:  108.00, real:  300.00 },
    { id:'b2',  sub:'Mortgage',               budget:  354.25, real:  100.00 },
    { id:'b3',  sub:'Property Taxes',         budget:   83.20, real:   66.56 },
    { id:'b4',  sub:'Electricity',            budget:  344.25, real:  240.98 },
    { id:'b5',  sub:'Water',                  budget:  131.20, real:  376.24 },
    { id:'b6',  sub:'Gas/Heating',            budget: 1038.00, real:  915.20 },
    { id:'b7',  sub:'Internet',               budget:  882.45, real:  176.49 },
    { id:'b8',  sub:'Cable',                  budget:  727.20, real:  654.48 },
    { id:'b9',  sub:'Mobile',                 budget:  442.40, real:  221.20 },
    { id:'b10', sub:'Landline',               budget: 1599.60, real:  959.76 },
    { id:'b11', sub:'Health Insurance',       budget:  586.50, real:  175.95 },
    { id:'b12', sub:'Car Insurance',          budget:  748.80, real:  449.28 },
    { id:'b13', sub:"Homeowner's Insurance",  budget:  340.20, real:  136.08 },
    { id:'b14', sub:"Renter's Insurance",     budget:   30.58, real:   12.23 },
    { id:'b15', sub:'Waste Disposal',         budget:  121.20, real:   60.60 },
    { id:'b16', sub:'Recycling',              budget:  367.20, real:  146.88 },
  ],
  savings: [
    { id:'s1', sub:'Emergency Fund',            budget:  609.70, real:  900.00 },
    { id:'s2', sub:'Retirement Savings (401k)', budget:  411.40, real:    0.00 },
    { id:'s3', sub:'Travel Fund',               budget:  123.00, real:  150.00 },
    { id:'s4', sub:'Home Improvement Fund',     budget:  784.70, real:    0.00 },
    { id:'s5', sub:'Education Fund',            budget:  467.00, real:  500.00 },
  ],
  debts: [
    { id:'d1', sub:'Credit Card Debt (Card 1)', budget:  983.10, real: 1000.00 },
    { id:'d2', sub:'Credit Card Debt (Card 2)', budget: 1148.00, real:  100.00 },
    { id:'d3', sub:'Student Loans',             budget:  268.80, real:  100.00 },
    { id:'d4', sub:'Car Loan',                  budget:  584.10, real:  600.00 },
    { id:'d5', sub:'Personal Loan',             budget:   44.00, real:    0.00 },
  ],
  subscriptions: [
    { id:'sub1', sub:'Netflix',  budget: 114.40, real: 100.00 },
    { id:'sub2', sub:'Disney+',  budget: 348.40, real:   0.00 },
    { id:'sub3', sub:'Hulu',     budget: 735.00, real: 500.00 },
  ],
}

/* ── localStorage helpers ─────────────────────────────────────────── */
const load = () => { try { const s = localStorage.getItem('bud'); return s ? JSON.parse(s) : SEED } catch { return SEED } }
const save = d => localStorage.setItem('bud', JSON.stringify(d))

/* ── Helpers ──────────────────────────────────────────────────────── */
const fmtM  = n => n == null ? '' : `$${Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}`
const uid   = () => Math.random().toString(36).slice(2)
const pctOf = (r, b) => b > 0 ? Math.round((r/b)*100) : 0
const sumF  = (arr, k) => arr.reduce((s,r) => s+(r[k]||0), 0)

/* ── Budget bar (indigo rect) ─────────────────────────────────────── */
const BudgetBar = ({ x, y, width, height }) => {
  if (!height || height <= 0) return null
  return <rect x={x} y={y} width={width} height={height} fill="#4a3fa0" fillOpacity={0.55} rx={2} />
}
const RealBar = ({ x, y, width, height }) => {
  if (!height || height <= 0) return null
  const bw = width * 0.52; const bx = x + (width - bw) / 2
  return <rect x={bx} y={y} width={bw} height={height} fill="#38bdf8" rx={2} />
}

/* ── Util bar ─────────────────────────────────────────────────────── */
const UtilBar = ({ pct, color }) => {
  const capped = Math.min(Math.abs(pct||0), 100)
  const c = (pct||0) > 100 ? '#e84474' : color
  return (
    <div style={{ display:'flex', alignItems:'center', gap:5 }}>
      <div style={{ width:70, height:7, background:'#0d1117', borderRadius:3, overflow:'hidden' }}>
        <div style={{ width:`${capped}%`, height:'100%', background:c, borderRadius:3 }} />
      </div>
      <span style={{ fontSize:9, color:(pct||0)>100?'#e84474':'#3a5575' }}>{pct}%</span>
    </div>
  )
}

/* ── Add Row Form ─────────────────────────────────────────────────── */
const AddForm = ({ fields, onAdd, color }) => {
  const init = Object.fromEntries(fields.map(f => [f.key, '']))
  const [form, setForm] = useState(init)
  const set = (k,v) => setForm(f => ({...f, [k]:v}))
  const submit = () => {
    if (!form[fields[0].key]) return
    onAdd({ id: uid(), ...Object.fromEntries(fields.map(f => [f.key, isNaN(form[f.key]) || f.type==='text' ? form[f.key] : parseFloat(form[f.key])||0])) })
    setForm(init)
  }
  return (
    <div style={{ marginTop:10, borderTop:'1px solid #1c2b3a', paddingTop:10 }}>
      <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:8 }}>
        {fields.map(f => (
          <div key={f.key} style={{ flex:1, minWidth:80 }}>
            <div style={{ fontSize:8, color:'#3a5575', marginBottom:3, letterSpacing:1, textTransform:'uppercase' }}>{f.label}</div>
            <input style={INP} placeholder={f.label} value={form[f.key]}
              onChange={e => set(f.key, e.target.value)} type={f.type||'text'} />
          </div>
        ))}
      </div>
      <button onClick={submit} style={{
        width:'100%', padding:'7px 0', background:'transparent',
        border:`1px solid ${color}`, borderRadius:4,
        color, fontSize:11, fontWeight:700, letterSpacing:1, cursor:'pointer',
      }}>+ Add</button>
    </div>
  )
}


/* ── Table Card — fixed height, scrollable body ───────────────────── */
const TableCard = ({ title, titleColor, headers, rows, totals, addForm, height = 420, style = {} }) => {
  return (
    <div style={{ background:'#111927', border:'1px solid #1c2b3a', borderRadius:4, padding:'16px 20px', display:'flex', flexDirection:'column', height, ...style }}>
      <div style={{ fontSize:10, fontWeight:700, letterSpacing:2, textTransform:'uppercase', textAlign:'center', color:titleColor, marginBottom:12, flexShrink:0 }}>{title}</div>
      <div style={{ flex:1, overflowY:'auto', minHeight:0 }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr style={{ position:'sticky', top:0, background:'#111927', zIndex:1 }}>
              {headers.map(h => <th key={h} style={{ fontSize:8, fontWeight:700, letterSpacing:1.5, textTransform:'uppercase', color:'#3a5575', padding:'4px 6px', textAlign:'left', borderBottom:'1px solid #1c2b3a', whiteSpace:'nowrap' }}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} style={{ borderBottom:'1px solid #0d1117' }}>
                {row.map((cell, j) => <td key={j} style={{ fontSize:10, padding:'4px 6px', color:'#b8c8d8', whiteSpace:'nowrap' }}>{cell}</td>)}
              </tr>
            ))}
          </tbody>
          {totals && (
            <tfoot>
              <tr style={{ borderTop:'1px solid #1c2b3a', position:'sticky', bottom:0, background:'#111927' }}>
                {totals.map((cell, j) => <td key={j} style={{ fontSize:10, padding:'6px 6px', color:'#4ec9f0', fontWeight:700, whiteSpace:'nowrap' }}>{cell}</td>)}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {addForm && <div style={{ flexShrink:0 }}>{addForm}</div>}
    </div>
  )
}


/* ── Delete button ────────────────────────────────────────────────── */
const Del = ({ onClick }) => (
  <button onClick={onClick} style={{ background:'none', border:'none', color:'#3a5575', cursor:'pointer', fontSize:11, padding:'0 4px' }}>✕</button>
)

/* ── Budget Summary (static, no add) ─────────────────────────────── */
const BUDGET_SUMMARY = [
  { source:'INCOME',        budget:45000,   pctB:null, real:16451,   pctR:null, util:37  },
  { source:'EXPENSES',      budget:10522.55,pctB:37,   real:7075.57, pctR:41,   util:67  },
  { source:'BILLS',         budget:7903.03, pctB:28,   real:4991.93, pctR:29,   util:63  },
  { source:'SAVINGS',       budget:3510.95, pctB:12,   real:1550.00, pctR:0,    util:44  },
  { source:'DEBTS',         budget:5187.15, pctB:18,   real:2850.00, pctR:17,   util:55  },
  { source:'SUBSCRIPTIONS', budget:1197.80, pctB:4,    real:600.00,  pctR:0,    util:50  },
  { source:'AMOUNT LEFT',   budget:16678.52,pctB:null, real:-616.49, pctR:-4,   util:null },
]

/* ═══════════════════════════════════════════════════════════════════ */
export default function App() {
  const [mIdx, setMIdx] = useState(0)
  const [year, setYear] = useState(2024)

  // All editable data lives here, persisted to localStorage
  const [db, setDb] = useState(load)
  const persist = newDb => { setDb(newDb); save(newDb) }

  const addRow    = (key, row) => persist({ ...db, [key]: [...db[key], row] })
  const deleteRow = (key, id)  => persist({ ...db, [key]: db[key].filter(r => r.id !== id) })

  const lastDay    = useMemo(() => monthEnd(mIdx, year), [mIdx, year])
  const startLabel = `${MONTHS[mIdx]} 01, ${year}`
  const endLabel   = `${MONTHS[mIdx]} ${pad(lastDay)}, ${year}`

  /* column 1 width = 1.8 / (1.8+0.55+1+1.1) = 1.8/4.45 — expressed as fr so bottom matches top */
  const COL = '1.8fr 1.55fr 1.1fr'   // col2 = 0.55+1=1.55, col3 = 1.1

  return (
    <div style={{ padding:'14px', maxWidth:1600, margin:'0 auto', background:'#0d1117', minHeight:'100vh' }}>

      {/* ════ ONE MASTER GRID — all rows share same 4 columns ══════════ */}
      <div style={{ display:'grid', gridTemplateColumns:'1.8fr 1.55fr 1.1fr', gap:8 }}>

        {/* CARD 1 — Date */}
        <div style={CARD}>
          <div style={{ display:'flex', gap:8, marginBottom:10 }}>
            <select style={SELECT_STYLE} value={mIdx} onChange={e => setMIdx(Number(e.target.value))}>
              {MONTHS.map((m,i) => <option key={m} value={i} style={{ background:'#111927', color:'#b8c8d8', fontStyle:'normal' }}>{m}</option>)}
            </select>
            <select style={SELECT_STYLE} value={year} onChange={e => setYear(Number(e.target.value))}>
              {YEARS.map(y => <option key={y} value={y} style={{ background:'#111927', color:'#b8c8d8', fontStyle:'normal' }}>{y}</option>)}
            </select>
          </div>
          <div style={{ fontStyle:'italic', fontWeight:700, fontSize:22, color:'#ffffff', letterSpacing:0.2, lineHeight:1.2, marginBottom:14 }}>
            {startLabel} – {endLabel}
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', borderTop:'1px solid #1c2b3a', paddingTop:12 }}>
            {[{label:'Initial Balance',value:'164.00'},{label:'Final Balance',value:'1,097.51'}].map(({label,value},i) => (
              <div key={label} style={{ paddingLeft:i===1?20:0, borderLeft:i===1?'1px solid #1c2b3a':'none' }}>
                <div style={LABEL}>{label}</div>
                <div style={{ marginTop:4, display:'flex', alignItems:'baseline', gap:5 }}>
                  <span style={{ fontSize:11, color:'#3a5575' }}>$</span>
                  <span style={{ fontSize:17, fontWeight:700, color:'#b8c8d8' }}>{value}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CARDS 2+3 — Currency + Totals wrapped in flex (col 2) */}
        <div style={{ display:'flex', gap:8 }}>

          {/* Currency */}
        <div style={{ ...CARD, display:'flex', flexDirection:'column', justifyContent:'center', gap:14, flex:'0 0 auto', minWidth:120 }}>
          <div>
            <div style={{ ...LABEL, marginBottom:6 }}>Currency</div>
            <div style={{ border:'1px solid #1c2b3a', borderRadius:3, padding:'4px 0', textAlign:'center', fontSize:14, color:'#b8c8d8', fontWeight:600 }}>$</div>
          </div>
          <div>
            <div style={{ ...LABEL, marginBottom:6 }}>Period</div>
            <div style={{ fontSize:11, lineHeight:1.8 }}>
              <span style={{ color:'#3a5575' }}>START </span><span style={{ color:'#b8c8d8' }}>{mIdx+1}/1/{year}</span><br/>
              <span style={{ color:'#3a5575' }}>END </span><span style={{ color:'#b8c8d8' }}>{mIdx+1}/{lastDay}/{year}</span>
            </div>
          </div>
        </div>

          {/* Totals */}
        <div style={{ ...CARD, display:'flex', alignItems:'stretch', flex:1 }}>
          {[
            { label:'Total Money Received', value:'$16,451.00', sub:null },
            { label:'Total Money Spent',    value:'$15,517.49', sub:'▲ +$933.51' },
          ].map(({label,value,sub},i) => (
            <div key={label} style={{ flex:1, display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center', paddingLeft:i===1?16:0, paddingRight:i===0?16:0, borderRight:i===0?'1px solid #1c2b3a':'none', textAlign:'center' }}>
              <div style={{ ...LABEL, marginBottom:8 }}>{label}</div>
              <div style={{ fontSize:26, fontWeight:700, color:'#ffffff', lineHeight:1 }}>{value}</div>
              {sub && <div style={{ fontSize:11, color:'#00c896', marginTop:6 }}>{sub}</div>}
            </div>
          ))}
        </div>

        </div>

        {/* CARD 4 — Income vs Expenses */}
        <div style={CARD}>
          <div style={{ ...LABEL, textAlign:'center', marginBottom:12, color:'#00c896' }}>Total Income vs Total Expenses</div>
          <div style={{ display:'flex', flexDirection:'column', gap:4, marginBottom:10 }}>
            {[['INCOME','#00c896'],['EXPENSES','#e84474']].map(([l,c]) => (
              <div key={l} style={{ display:'flex', alignItems:'center', gap:6, fontSize:10, color:'#3a5575' }}>
                <div style={{ width:10, height:10, background:c, borderRadius:2 }} />{l}
              </div>
            ))}
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
            {[{v:16451,c:'#00c896'},{v:15517,c:'#e84474'}].map(({v,c},i) => (
              <div key={i} style={{ height:14, background:'#0d1117', borderRadius:2, overflow:'hidden' }}>
                <div style={{ height:'100%', width:`${(v/20000)*100}%`, background:c, borderRadius:2 }} />
              </div>
            ))}
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', fontSize:8, color:'#3a5575', marginTop:5 }}>
            {['0','5,000','10,000','15,000','20,000'].map(v => <span key={v}>{v}</span>)}
          </div>
        </div>

        {/* CARD 5 — Budget vs Real */}
        <div style={CARD}>
          <div style={{ ...LABEL, textAlign:'center', color:'#4ec9f0', marginBottom:10 }}>Budget vs Real</div>
          <div style={{ display:'flex', gap:18, justifyContent:'center', alignItems:'center', marginBottom:8 }}>
            <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:9, color:'#3a5575' }}>
              <div style={{ width:12, height:12, background:'#38bdf8', borderRadius:2 }} /> REAL
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:9, color:'#3a5575' }}>
              <div style={{ width:18, height:2, borderTop:'2px dashed #7060b8' }} />
              <div style={{ width:12, height:12, background:'#4a3fa0', opacity:0.7, borderRadius:2 }} /> BUDGET
            </div>
          </div>
          <ResponsiveContainer width="100%" height={170}>
            <BarChart data={BAR_DATA} barCategoryGap="20%" barGap={0} margin={{ top:4,right:4,left:0,bottom:4 }}>
              <XAxis dataKey="name" tick={{ fill:'#3a5070', fontSize:8.5 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'#3a5070', fontSize:8.5 }} axisLine={false} tickLine={false}
                ticks={[0,2500,5000,7500,10000,12500]} tickFormatter={v => v===0?'0':`${v/1000}k`} />
              <Tooltip contentStyle={{ background:'#111927', border:'1px solid #1c2b3a', fontSize:11 }} formatter={(v,n) => [`$${v.toLocaleString()}`,n]} />
              <ReferenceLine y={0} stroke="#1e2d3e" />
              <Bar dataKey="budget" shape={<BudgetBar />} name="Budget" />
              <Bar dataKey="real"   shape={<RealBar />}   name="Real"   />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* CARDS 6+7 — Allocation + Left to Budget wrapped in flex (col 2) */}
        <div style={{ display:'flex', gap:8 }}>

          {/* Allocation */}
        <div style={{ ...CARD, flex:1 }}>
          <div style={{ ...LABEL, textAlign:'center', color:'#00d4b8', marginBottom:10 }}>Allocation Summary (Budget)</div>
          <div style={{ display:'flex', alignItems:'center', gap:6 }}>
            <div style={{ display:'flex', flexDirection:'column', gap:8, fontSize:9, minWidth:70 }}>
              {ALLOC_DATA.slice(1).map(d => (
                <div key={d.name}>
                  <div style={{ color:'#3a5575' }}>{d.name}</div>
                  <div style={{ color:'#b8c8d8' }}>{d.pct}%</div>
                </div>
              ))}
            </div>
            <div style={{ flex:1 }}>
              <PieChart width={130} height={150}>
                <Pie data={ALLOC_DATA} cx={62} cy={72} outerRadius={65} dataKey="pct" paddingAngle={1} startAngle={90} endAngle={-270}>
                  {ALLOC_DATA.map((d,i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background:'#111927', border:'1px solid #1c2b3a', fontSize:11 }} formatter={(v,n) => [`${v}%`,n]} />
              </PieChart>
            </div>
            <div style={{ fontSize:9, textAlign:'right' }}>
              <div style={{ color:'#3a5575' }}>EXPENSES</div>
              <div style={{ color:'#b8c8d8', fontWeight:700 }}>37.2%</div>
            </div>
          </div>
        </div>

          {/* Left to Budget */}
        <div style={{ ...CARD, flex:1 }}>
          <div style={{ ...LABEL, textAlign:'center', color:'#9b7fe8', marginBottom:16 }}>Left to Budget / Left to Spend</div>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:20 }}>
            <div style={{ fontSize:11, fontWeight:700, color:'#b8c8d8', whiteSpace:'nowrap' }}>LEFT TO BUDGET</div>
            <div style={{ flex:1, background:'#00c896', borderRadius:3, padding:'8px 10px', display:'flex', justifyContent:'flex-end' }}>
              <span style={{ fontSize:12, fontWeight:700, color:'#071410' }}>+$16,679</span>
            </div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ fontSize:11, fontWeight:700, color:'#e84474' }}>-$616</div>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
              <div style={{ width:3, height:36, background:'#e84474', borderRadius:2 }} />
              <div style={{ fontSize:8, color:'#3a5575' }}>$0</div>
            </div>
            <div style={{ fontSize:11, fontWeight:700, color:'#b8c8d8' }}>LEFT TO SPEND</div>
          </div>
        </div>

        </div>

        {/* CARD 8 — Bills Breakdown */}
        <div style={CARD}>
          <div style={{ ...LABEL, textAlign:'center', color:'#f5c842', marginBottom:10 }}>Bills Breakdown</div>
          <div style={{ display:'flex', alignItems:'center', gap:4 }}>
            <div style={{ display:'flex', flexDirection:'column', gap:6, fontSize:9, minWidth:68 }}>
              {BILLS_DONUT.filter(b => b.side==='L').map(b => (
                <div key={b.name}><div style={{ color:'#3a5575' }}>{b.name}</div><div style={{ color:'#b8c8d8' }}>{b.pct}%</div></div>
              ))}
            </div>
            <div style={{ flex:1, display:'flex', justifyContent:'center' }}>
              <PieChart width={120} height={140}>
                <Pie data={BILLS_DONUT} cx={56} cy={68} innerRadius={32} outerRadius={56} dataKey="pct" paddingAngle={1} startAngle={90} endAngle={-270}>
                  {BILLS_DONUT.map((d,i) => <Cell key={i} fill={d.color} />)}
                </Pie>
              </PieChart>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:6, fontSize:9, minWidth:68, textAlign:'right' }}>
              {BILLS_DONUT.filter(b => b.side==='R').map(b => (
                <div key={b.name}><div style={{ color:'#3a5575' }}>{b.name}</div><div style={{ color:'#b8c8d8' }}>{b.pct}%</div></div>
              ))}
            </div>
          </div>
        </div>


        {/* ── ROW 3 ── */}

        {/* Col 1 — Budget Summary + Income */}
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          <TableCard height={210}
            title="Budget Summary" titleColor="#e84474"
            headers={['Source','Budget','%','Real','%','Util']}
            rows={BUDGET_SUMMARY.map(r => [
              <span style={{ color: r.source==='AMOUNT LEFT'?'#f5c842':'#b8c8d8' }}>{r.source}</span>,
              <span style={{ color: r.source==='AMOUNT LEFT'?'#f5c842':'#b8c8d8' }}>{fmtM(r.budget)}</span>,
              r.pctB!=null?`${r.pctB}%`:'',
              <span style={{ color: r.real<0?'#e84474': r.source==='AMOUNT LEFT'?'#f5c842':'#b8c8d8' }}>{fmtM(r.real)}</span>,
              r.pctR!=null?`${r.pctR}%`:'',
              r.util!=null?<UtilBar pct={r.util} color="#e84474" />:'',
            ])}
          />
          <TableCard height={232}
            title="Income" titleColor="#f5c842"
            headers={['Source','Expected','Real','Util','']}
            rows={db.income.map(r => [
              r.source, fmtM(r.expected), fmtM(r.real),
              <UtilBar pct={pctOf(r.real,r.expected)} color="#f5c842" />,
              <Del onClick={() => deleteRow('income', r.id)} />,
            ])}
            addForm={
              <AddForm color="#f5c842"
                fields={[
                  { key:'source',   label:'Source',   type:'text'   },
                  { key:'expected', label:'Expected',  type:'number' },
                  { key:'real',     label:'Actual',    type:'number' },
                ]}
                onAdd={row => addRow('income', row)}
              />
            }
          />
        </div>

        {/* Expenses — cols 2+3 */}
        <TableCard height={450}
          title="Expenses" titleColor="#00c896"
          headers={['Sub-Category','Budget','Real','Util','']}
          rows={db.expenses.map(r => [
            r.sub, fmtM(r.budget), fmtM(r.real),
            <UtilBar pct={pctOf(r.real,r.budget)} color="#00c896" />,
            <Del onClick={() => deleteRow('expenses', r.id)} />,
          ])}
          totals={['TOTAL', fmtM(sumF(db.expenses,'budget')), fmtM(sumF(db.expenses,'real')), `${pctOf(sumF(db.expenses,'real'),sumF(db.expenses,'budget'))}%`, '']}
          addForm={
            <AddForm color="#00c896"
              fields={[
                { key:'sub',    label:'Category', type:'text'   },
                { key:'budget', label:'Budget',   type:'number' },
                { key:'real',   label:'Actual',   type:'number' },
              ]}
              onAdd={row => addRow('expenses', row)}
            />
          }
        />

        {/* Bills — col 4 */}
        <TableCard height={450}
          title="Bills" titleColor="#a78bfa"
          headers={['Sub-Category','Budget','Real','Util','']}
          rows={db.bills.map(r => [
            r.sub, fmtM(r.budget), fmtM(r.real),
            <UtilBar pct={pctOf(r.real,r.budget)} color="#a78bfa" />,
            <Del onClick={() => deleteRow('bills', r.id)} />,
          ])}
          totals={['TOTAL', fmtM(sumF(db.bills,'budget')), fmtM(sumF(db.bills,'real')), `${pctOf(sumF(db.bills,'real'),sumF(db.bills,'budget'))}%`, '']}
          addForm={
            <AddForm color="#a78bfa"
              fields={[
                { key:'sub',    label:'Category', type:'text'   },
                { key:'budget', label:'Budget',   type:'number' },
                { key:'real',   label:'Actual',   type:'number' },
              ]}
              onAdd={row => addRow('bills', row)}
            />
          }
        />

        {/* ── ROW 4 ── */}

        {/* Savings — col 1 */}
        <TableCard height={450}
          title="Savings" titleColor="#f5c842"
          headers={['Sub-Category','Budget','Real','Util','']}
          rows={db.savings.map(r => [
            r.sub, fmtM(r.budget), fmtM(r.real),
            <UtilBar pct={pctOf(r.real,r.budget)} color="#f5c842" />,
            <Del onClick={() => deleteRow('savings', r.id)} />,
          ])}
          totals={['TOTAL', fmtM(sumF(db.savings,'budget')), fmtM(sumF(db.savings,'real')), '', '']}
          addForm={
            <AddForm color="#f5c842"
              fields={[
                { key:'sub',    label:'Category', type:'text'   },
                { key:'budget', label:'Budget',   type:'number' },
                { key:'real',   label:'Actual',   type:'number' },
              ]}
              onAdd={row => addRow('savings', row)}
            />
          }
        />

        {/* Debts — cols 2+3 */}
        <TableCard height={450}
          title="Debts" titleColor="#e84474"
          headers={['Sub-Category','Budget','Real','Util','']}
          rows={db.debts.map(r => [
            r.sub, fmtM(r.budget), fmtM(r.real),
            <UtilBar pct={pctOf(r.real,r.budget)} color="#e84474" />,
            <Del onClick={() => deleteRow('debts', r.id)} />,
          ])}
          totals={['TOTAL', fmtM(sumF(db.debts,'budget')), fmtM(sumF(db.debts,'real')), '', '']}
          addForm={
            <AddForm color="#e84474"
              fields={[
                { key:'sub',    label:'Category', type:'text'   },
                { key:'budget', label:'Budget',   type:'number' },
                { key:'real',   label:'Actual',   type:'number' },
              ]}
              onAdd={row => addRow('debts', row)}
            />
          }
        />

        {/* Subscriptions — col 4 */}
        <TableCard height={450}
          title="Subscriptions" titleColor="#38bdf8"
          headers={['Sub-Category','Budget','Real','Util','']}
          rows={db.subscriptions.map(r => [
            r.sub, fmtM(r.budget), fmtM(r.real),
            <UtilBar pct={pctOf(r.real,r.budget)} color="#38bdf8" />,
            <Del onClick={() => deleteRow('subscriptions', r.id)} />,
          ])}
          totals={['TOTAL', fmtM(sumF(db.subscriptions,'budget')), fmtM(sumF(db.subscriptions,'real')), '', '']}
          addForm={
            <AddForm color="#38bdf8"
              fields={[
                { key:'sub',    label:'Service',  type:'text'   },
                { key:'budget', label:'Budget',   type:'number' },
                { key:'real',   label:'Actual',   type:'number' },
              ]}
              onAdd={row => addRow('subscriptions', row)}
            />
          }
        />

      </div>
    </div>
  )
}