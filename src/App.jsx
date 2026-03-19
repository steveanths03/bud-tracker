import React, { useState, useMemo } from 'react'
import { BarChart, Bar, ComposedChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip, ReferenceLine, PieChart, Pie, Cell } from 'recharts'

/* ── Date helpers ─────────────────────────────────────────────────── */
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const YEARS  = Array.from({ length: 10 }, (_, i) => 2020 + i)
const isLeap   = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
const monthEnd = (mIdx, y) => [31, isLeap(y)?29:28, 31,30,31,30,31,31,30,31,30,31][mIdx]
const pad      = n => String(n).padStart(2,'0')

/* ── Currency config ──────────────────────────────────────────────── */
const CURRENCIES = [
  { code:'USD', symbol:'$',  name:'US Dollar'      },
  { code:'EUR', symbol:'€',  name:'Euro'            },
  { code:'GBP', symbol:'£',  name:'British Pound'   },
  { code:'INR', symbol:'₹',  name:'Indian Rupee'    },
  { code:'JPY', symbol:'¥',  name:'Japanese Yen'    },
  { code:'AUD', symbol:'A$', name:'Australian Dollar'},
  { code:'CAD', symbol:'C$', name:'Canadian Dollar' },
]

/* base rates vs USD — updated live via useEffect in App */
let LIVE_RATES = { USD:1, EUR:0.92, GBP:0.79, INR:83.5, JPY:149.5, AUD:1.53, CAD:1.36 }

/* convert a USD-stored value to display currency */
const cvt = (usdVal, toCurrency) => {
  const rate = LIVE_RATES[toCurrency] || 1
  return usdVal * rate
}
/* convert a display-currency input back to USD for storage */
const toUSD = (displayVal, fromCurrency) => {
  const rate = LIVE_RATES[fromCurrency] || 1
  return displayVal / rate
}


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

/* ── Category colours ─────────────────────────────────────────────── */
const CAT_COLOR = {
  Income:        '#f5c842',
  Expenses:      '#00c896',
  Bills:         '#a78bfa',
  Savings:       '#38bdf8',
  Debts:         '#e84474',
  Subscriptions: '#fb923c',
}
const CATEGORY_LIST = ['Income','Expenses','Bills','Savings','Debts','Subscriptions']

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

/* ── Seed data ────────────────────────────────────────────────────── */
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
  transactions: [],
  initialBalance: 164,
  currency: 'USD',
}

/* ── localStorage ─────────────────────────────────────────────────── */
const load = () => {
  try {
    const s = localStorage.getItem('bud')
    if (!s) return SEED
    const parsed = JSON.parse(s)
    return { ...SEED, ...parsed, transactions: parsed.transactions || [], initialBalance: parsed.initialBalance ?? 164, currency: parsed.currency || 'USD' }
  } catch { return SEED }
}
const save = d => localStorage.setItem('bud', JSON.stringify(d))

/* ── Helpers ──────────────────────────────────────────────────────── */
const fmtM  = n => n == null ? '' : `$${Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}`
const fmtC  = (usdVal, currency) => {
  if (usdVal == null) return ''
  const cur = CURRENCIES.find(c=>c.code===currency) || CURRENCIES[0]
  const val = cvt(Math.abs(usdVal), currency)
  const decimals = currency === 'JPY' ? 0 : 2
  return `${cur.symbol}${val.toLocaleString('en-US',{minimumFractionDigits:decimals,maximumFractionDigits:decimals})}`
}
const uid   = () => Math.random().toString(36).slice(2)
const pctOf = (r, b) => b > 0 ? Math.round((r/b)*100) : 0
const sumF  = (arr, k) => arr.reduce((s,r) => s+(r[k]||0), 0)

/* ── Custom bar shapes ────────────────────────────────────────────── */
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

/* ═══════════════════════════════════════════════════════════════════
   BUDGET TABLE — inline-editable Excel-style card
   schema='income'  → fields: source(text), expected(num), real(num)
   schema='budget'  → fields: sub(text), budget(num), real(num)
═══════════════════════════════════════════════════════════════════ */
const BINP = {
  background:'transparent', border:'none', outline:'none',
  color:'#b8c8d8', fontFamily:'inherit', fontSize:10,
  width:'100%', padding:0, cursor:'text',
}

const makeBlankBudgetRow = (schema) =>
  schema === 'income'
    ? { _key: uid(), source:'', expected:'', real:'' }
    : { _key: uid(), sub:'', budget:'', real:'' }

const BudgetTable = ({ title, titleColor, schema='budget', rows, transactions=[], onAdd, onEdit, onDelete, height=420, showTotals=false, currency='USD' }) => {
  const fmt  = v => fmtC(v, currency)
  const toD  = v => cvt(v, currency)   // USD → display
  const toS  = v => toUSD(v, currency) // display input → USD
  const [pending,   setPending]   = useState([makeBlankBudgetRow(schema)])
  const [editingId, setEditingId] = useState(null)
  const [editDraft, setEditDraft] = useState({})

  /* ── pending row helpers ── */
  const setPF = (key, field, value) =>
    setPending(rs => rs.map(r => r._key === key ? { ...r, [field]: value } : r))

  const commitPending = (key) => {
    setPending(rs => {
      const r = rs.find(x => x._key === key)
      if (!r) return rs
      const firstVal = schema === 'income' ? r.source : r.sub
      if (!firstVal) return rs
      onAdd({
        id: uid(),
        ...(schema === 'income'
          ? { source: r.source, expected: toS(parseFloat(r.expected)||0), real: 0 }
          : { sub: r.sub, budget: toS(parseFloat(r.budget)||0), real: 0 })
      })
      const rest = rs.filter(x => x._key !== key)
      return rest.length > 0 ? rest : [makeBlankBudgetRow(schema)]
    })
  }

  const pendingKeyDown = (e, key) => {
    if (e.key === 'Enter') { e.preventDefault(); commitPending(key) }
  }

  /* ── edit saved row helpers ── */
  const startEdit = (r) => {
    setEditingId(r.id)
    setEditDraft(schema === 'income'
      ? { source: r.source, expected: String(toD(r.expected)) }
      : { sub: r.sub, budget: String(toD(r.budget)) })
  }
  const setDF = (field, value) => setEditDraft(d => ({ ...d, [field]: value }))
  const saveEdit = () => {
    if (!editingId) return
    const firstVal = schema === 'income' ? editDraft.source : editDraft.sub
    if (!firstVal) return
    onEdit(editingId, schema === 'income'
      ? { source: editDraft.source, expected: toS(parseFloat(editDraft.expected)||0) }
      : { sub: editDraft.sub, budget: toS(parseFloat(editDraft.budget)||0) })
    setEditingId(null); setEditDraft({})
  }
  const cancelEdit = () => { setEditingId(null); setEditDraft({}) }
  const editKeyDown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); saveEdit() }
    if (e.key === 'Escape') { e.preventDefault(); cancelEdit() }
  }

  /* derive actual spent per sub-category / source from transaction log */
  const derivedReal = useMemo(() => {
    const map = {}
    transactions.forEach(t => {
      const key = t.subCategory
      map[key] = (map[key] || 0) + t.amount
    })
    return map
  }, [transactions])

  const getReal = (r) => {
    const nameKey = schema === 'income' ? r.source : r.sub
    return derivedReal[nameKey] || 0
  }

  /* ── totals ── */
  const totalBudget = showTotals ? rows.reduce((s,r) => s + (schema==='income'? r.expected : r.budget), 0) : 0
  const totalReal   = showTotals ? rows.reduce((s,r) => s + getReal(r), 0) : 0
  const totalPct    = showTotals && totalBudget > 0 ? Math.round((totalReal/totalBudget)*100) : 0

  const TDcell = { fontSize:10, padding:'0 6px', height:32, verticalAlign:'middle', borderBottom:'1px solid #0d1117' }

  return (
    <>
    <style>{`
      .brow { transition: background 0.1s; }
      .brow:hover { background: rgba(78,201,240,0.04) !important; }
      .brow:hover .bcell { color: #c8d8e8 !important; border-bottom: 1px dashed #2a4060 !important; }
      .brow:hover .bedit-hint { opacity:1 !important; }
      .brow:hover td:first-child { border-left: 2px solid #1c3a50; }
      .brow td:first-child { border-left: 2px solid transparent; transition: border-color 0.1s; }
      .bcell { border-bottom: 1px solid transparent; transition: border-color 0.1s, color 0.1s; padding-bottom:1px; display:inline-block; }
      .bedit-hint { opacity:0; transition: opacity 0.15s; }
    `}</style>
    <div style={{ background:'#111927', border:'1px solid #1c2b3a', borderRadius:4, display:'flex', flexDirection:'column', height, overflow:'hidden' }}>
      {/* header */}
      <div style={{ fontSize:10, fontWeight:700, letterSpacing:2, textTransform:'uppercase', textAlign:'center', color:titleColor, padding:'12px 16px 8px', flexShrink:0, borderBottom:'1px solid #1c2b3a' }}>{title}</div>

      {/* scrollable table — fills available space */}
      <div style={{ flex:1, overflowY:'auto', minHeight:0, display:'flex', flexDirection:'column' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr style={{ position:'sticky', top:0, background:'#0a1018', zIndex:1 }}>
              {schema === 'income' ? (
                <>
                  <th style={thS}>Source</th>
                  <th style={thS}>Expected</th>
                  <th style={thS}>Actual</th>
                  <th style={thS}>Util</th>
                  <th style={{ ...thS, width:52 }}></th>
                </>
              ) : (
                <>
                  <th style={thS}>Sub-Category</th>
                  <th style={thS}>Budget</th>
                  <th style={thS}>Actual</th>
                  <th style={thS}>Util</th>
                  <th style={{ ...thS, width:52 }}></th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {/* saved rows */}
            {rows.map((r, i) => {
              const isEditing = editingId === r.id
              const nameVal  = schema === 'income' ? r.source   : r.sub
              const bdgVal   = schema === 'income' ? r.expected : r.budget
              const realVal  = getReal(r)
              const pct      = bdgVal > 0 ? Math.round((realVal/bdgVal)*100) : 0
              return (
                <tr key={r.id} className={isEditing ? '' : 'brow'} style={{
                  borderBottom:'1px solid #0d1117',
                  background: isEditing ? '#0f1d2a' : i%2===0 ? 'transparent' : 'rgba(255,255,255,0.012)',
                  outline: isEditing ? '1px solid #1c3a50' : 'none', outlineOffset:-1,
                }}>
                  {/* name / source */}
                  <td style={TDcell}>
                    {isEditing
                      ? <input value={schema==='income'?editDraft.source:editDraft.sub} style={BINP}
                          onChange={e => setDF(schema==='income'?'source':'sub', e.target.value)} onKeyDown={editKeyDown} autoFocus />
                      : <span className="bcell" style={{ fontSize:10, color:'#b8c8d8', cursor:'text' }} onClick={() => startEdit(r)}>{nameVal}</span>
                    }
                  </td>
                  {/* budget / expected */}
                  <td style={TDcell}>
                    {isEditing
                      ? <div style={{ display:'flex', alignItems:'center', gap:2 }}>
                          <span style={{ fontSize:9, color:'#3a5575' }}>{(CURRENCIES.find(c=>c.code===currency)||CURRENCIES[0]).symbol}</span>
                          <input type="number" value={schema==='income'?editDraft.expected:editDraft.budget} style={{ ...BINP, flex:1 }}
                            onChange={e => setDF(schema==='income'?'expected':'budget', e.target.value)} onKeyDown={editKeyDown} />
                        </div>
                      : <span className="bcell" style={{ fontSize:10, color:'#b8c8d8', cursor:'text' }} onClick={() => startEdit(r)}>{fmt(bdgVal)}</span>
                    }
                  </td>
                  {/* real — read-only, derived from transactions */}
                  <td style={TDcell}>
                    <span style={{ fontSize:10, color: realVal > 0 ? '#b8c8d8' : '#3a5575' }}>{fmt(realVal)}</span>
                  </td>
                  {/* util bar */}
                  <td style={{ ...TDcell, cursor: isEditing ? 'default' : 'pointer' }} onClick={() => !isEditing && startEdit(r)}>
                    <UtilBar pct={pct} color={titleColor} />
                  </td>
                  {/* actions */}
                  <td style={{ ...TDcell, textAlign:'center', width:52 }}>
                    {isEditing ? (
                      <span style={{ display:'flex', gap:4, justifyContent:'center' }}>
                        <button onClick={saveEdit}   style={{ background:'none', border:'none', cursor:'pointer', fontSize:13, color:'#00c896', padding:0 }} title="Save (Enter)">✓</button>
                        <button onClick={cancelEdit} style={{ background:'none', border:'none', cursor:'pointer', fontSize:12, color:'#e84474', padding:0 }} title="Cancel (Esc)">✕</button>
                      </span>
                    ) : (
                      <span style={{ display:'flex', gap:4, justifyContent:'center' }}>
                        <button onClick={() => startEdit(r)} className="bedit-hint" style={{ background:'none', border:'none', cursor:'pointer', fontSize:11, color:'#4ec9f0', padding:0, opacity:0 }} title="Edit row">✎</button>
                        <button onClick={() => onDelete(r.id)} style={{ background:'none', border:'none', color:'#3a5575', cursor:'pointer', fontSize:11, padding:'0 2px' }}>✕</button>
                      </span>
                    )}
                  </td>
                </tr>
              )
            })}

            {/* pending (new) rows */}
            {pending.map(r => {
              const firstVal = schema === 'income' ? r.source : r.sub
              const isReady  = !!firstVal
              return (
                <tr key={r._key} style={{ borderBottom:'1px solid #1c2b3a', background:'#0f1d2a', outline: isReady ? '1px solid #1c3a50' : 'none', outlineOffset:-1 }}>
                  <td style={TDcell}>
                    <input placeholder={schema==='income'?'Source…':'Sub-category…'}
                      value={schema==='income'?r.source:r.sub} style={{ ...BINP, color:'#3a5575' }}
                      onChange={e => setPF(r._key, schema==='income'?'source':'sub', e.target.value)}
                      onKeyDown={e => pendingKeyDown(e, r._key)} />
                  </td>
                  <td style={TDcell}>
                    <div style={{ display:'flex', alignItems:'center', gap:2 }}>
                      <span style={{ fontSize:9, color:'#3a5575' }}>{(CURRENCIES.find(c=>c.code===currency)||CURRENCIES[0]).symbol}</span>
                      <input type="number" placeholder="0.00"
                        value={schema==='income'?r.expected:r.budget} style={{ ...BINP, color:'#3a5575', flex:1 }}
                        onChange={e => setPF(r._key, schema==='income'?'expected':'budget', e.target.value)}
                        onKeyDown={e => pendingKeyDown(e, r._key)} />
                    </div>
                  </td>
                  <td style={TDcell}>
                    <span style={{ fontSize:10, color:'#3a5575', fontStyle:'italic' }}>auto</span>
                  </td>
                  <td style={TDcell} />
                  <td style={{ ...TDcell, textAlign:'center' }}>
                    <button onClick={() => commitPending(r._key)} style={{ background:'none', border:'none', cursor: isReady?'pointer':'default', fontSize:13, color: isReady?'#00c896':'#1c2b3a', padding:0 }} title="Save row (Enter)">✓</button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {/* grid-lined filler — expands to fill remaining vertical space */}
        <div style={{ flex:1, backgroundImage:'repeating-linear-gradient(transparent, transparent 31px, #0d1117 31px, #0d1117 32px)', backgroundSize:'100% 32px', borderTop: rows.length || pending.length ? 'none' : '1px solid #0d1117' }} />
      </div>

      {/* + Add row — pinned above totals */}
      <button onClick={() => setPending(rs => [...rs, makeBlankBudgetRow(schema)])} style={{
        width:'100%', padding:'6px 0', background:'transparent', border:'none',
        borderTop:'1px solid #1c2b3a', color:'#3a5575', fontSize:11,
        fontWeight:700, letterSpacing:1, cursor:'pointer', flexShrink:0,
        display:'flex', alignItems:'center', justifyContent:'center', gap:6,
      }}>
        <span style={{ fontSize:14, lineHeight:1 }}>+</span> Add row
      </button>

      {/* totals — pinned to bottom */}
      {showTotals && (
        <div style={{ flexShrink:0, borderTop:'1px solid #1c2b3a', background:'#0d1117' }}>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <tbody>
              <tr>
                <td style={{ fontSize:10, padding:'7px 6px', color:'#4ec9f0', fontWeight:700 }}>TOTAL</td>
                <td style={{ fontSize:10, padding:'7px 6px', color:'#4ec9f0', fontWeight:700 }}>{fmt(totalBudget)}</td>
                <td style={{ fontSize:10, padding:'7px 6px', color:'#4ec9f0', fontWeight:700 }}>{fmt(totalReal)}</td>
                <td style={{ fontSize:10, padding:'7px 6px', color:'#4ec9f0', fontWeight:700 }}>{totalPct}%</td>
                <td style={{ width:52 }} />
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
    </>
  )
}

const thS = { fontSize:8, fontWeight:700, letterSpacing:1.5, textTransform:'uppercase', color:'#3a5575', padding:'5px 6px', textAlign:'left', borderBottom:'1px solid #1c2b3a', whiteSpace:'nowrap', background:'#0a1018' }

/* ── Delete button ────────────────────────────────────────────────── */
const Del = ({ onClick }) => (
  <button onClick={onClick} style={{ background:'none', border:'none', color:'#3a5575', cursor:'pointer', fontSize:11, padding:'0 4px' }}>✕</button>
)




/* ════════════════════════════════════════════════════════════════════
   TRANSACTION TRACKER  —  inline-editable Excel-style table
════════════════════════════════════════════════════════════════════ */

const TODAY = new Date().toISOString().slice(0, 10)

const CELL_INP = {
  background: 'transparent', border: 'none', outline: 'none',
  color: '#b8c8d8', fontFamily: 'inherit', fontSize: 11,
  width: '100%', padding: '0', cursor: 'text',
}
const CELL_SEL = {
  background: 'transparent', border: 'none', outline: 'none',
  color: '#b8c8d8', fontFamily: 'inherit', fontSize: 11,
  width: '100%', padding: '0', cursor: 'pointer',
  appearance: 'none', WebkitAppearance: 'none',
}

/* a single pending (unsaved) row */
const makeBlankRow = () => ({
  _key:        Math.random().toString(36).slice(2),
  date:        TODAY,
  amount:      '',
  category:    'Expenses',
  subCategory: '',
  description: '',
})

const TransactionTracker = ({ db, onAddTxn, onDelTxn, onEditTxn, mIdx, year, currency='USD' }) => {
  const fmt  = v => fmtC(v, currency)
  const toD  = v => cvt(v, currency)
  const toS  = v => toUSD(v, currency)
  const [filterCat, setFilterCat] = useState('All')
  const [search,    setSearch]    = useState('')
  const [sortField, setSortField] = useState('date')
  const [sortAsc,   setSortAsc]   = useState(true)
  /* pending rows = new rows being typed but not yet committed */
  const [pending,   setPending]   = useState([makeBlankRow()])
  /* editingId = id of the saved row currently being edited inline */
  const [editingId, setEditingId] = useState(null)
  const [editDraft, setEditDraft] = useState({})

  /* sub-category options driven by budget cards */
  const subOpts = useMemo(() => ({
    Income:        db.income.map(r => r.source),
    Expenses:      db.expenses.map(r => r.sub),
    Bills:         db.bills.map(r => r.sub),
    Savings:       db.savings.map(r => r.sub),
    Debts:         db.debts.map(r => r.sub),
    Subscriptions: db.subscriptions.map(r => r.sub),
  }), [db])

  /* update a field in a pending row */
  const setPendingField = (key, field, value) => {
    setPending(rows => rows.map(r => {
      if (r._key !== key) return r
      const updated = { ...r, [field]: value }
      if (field === 'category') updated.subCategory = ''   // reset sub when cat changes
      return updated
    }))
  }

  /* commit a pending row — save it and push a fresh blank below */
  const commitRow = (key) => {
    setPending(rows => {
      const row = rows.find(r => r._key === key)
      if (!row || !row.date || !row.amount || !row.subCategory) return rows
      onAddTxn({
        id:          uid(),
        date:        row.date,
        amount:      toS(parseFloat(row.amount) || 0),
        category:    row.category,
        subCategory: row.subCategory,
        description: row.description,
      })
      /* if this was the last pending row, keep one blank; otherwise remove it */
      const remaining = rows.filter(r => r._key !== key)
      return remaining.length > 0 ? remaining : [makeBlankRow()]
    })
  }

  /* pressing Enter on a pending row commits it */
  const handleKeyDown = (e, key) => {
    if (e.key === 'Enter') { e.preventDefault(); commitRow(key) }
  }

  /* add another blank row explicitly */
  const addBlankRow = () => setPending(r => [...r, makeBlankRow()])

  /* start editing a saved row */
  const startEdit = (t) => {
    setEditingId(t.id)
    setEditDraft({ date: t.date, amount: String(toD(t.amount)), category: t.category, subCategory: t.subCategory, description: t.description || '' })
  }

  /* update a field in the draft */
  const setDraftField = (field, value) => {
    setEditDraft(d => {
      const updated = { ...d, [field]: value }
      if (field === 'category') updated.subCategory = ''
      return updated
    })
  }

  /* save edits back */
  const saveEdit = () => {
    if (!editDraft.date || !editDraft.amount || !editDraft.subCategory) return
    onEditTxn(editingId, { date: editDraft.date, amount: toS(parseFloat(editDraft.amount)||0), category: editDraft.category, subCategory: editDraft.subCategory, description: editDraft.description })
    setEditingId(null)
    setEditDraft({})
  }

  /* cancel editing */
  const cancelEdit = () => { setEditingId(null); setEditDraft({}) }

  const editKeyDown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); saveEdit() }
    if (e.key === 'Escape') { e.preventDefault(); cancelEdit() }
  }

  /* month filter */
  const monthTxns = useMemo(() => (db.transactions || []).filter(t => {
    const d = new Date(t.date + 'T00:00:00')
    return d.getFullYear() === year && d.getMonth() === mIdx
  }), [db.transactions, mIdx, year])

  /* category totals */
  const catTotals = useMemo(() => {
    const totals = {}; CATEGORY_LIST.forEach(c => { totals[c] = 0 })
    monthTxns.forEach(t => { if (totals[t.category] !== undefined) totals[t.category] += t.amount })
    return totals
  }, [monthTxns])

  /* displayed (sorted + filtered) */
  const displayed = useMemo(() => {
    let arr = [...monthTxns]
    if (filterCat !== 'All') arr = arr.filter(t => t.category === filterCat)
    if (search) arr = arr.filter(t =>
      t.subCategory.toLowerCase().includes(search.toLowerCase()) ||
      (t.description || '').toLowerCase().includes(search.toLowerCase())
    )
    arr.sort((a, b) => {
      let av = a[sortField], bv = b[sortField]
      if (sortField === 'amount') { av = +av; bv = +bv }
      if (av < bv) return sortAsc ? -1 : 1
      if (av > bv) return sortAsc ? 1 : -1
      return 0
    })
    return arr
  }, [monthTxns, filterCat, search, sortField, sortAsc])

  const toggleSort = f => { if (sortField === f) setSortAsc(a => !a); else { setSortField(f); setSortAsc(true) } }

  const TH = ({ field, label, w }) => (
    <th onClick={() => toggleSort(field)} style={{
      fontSize: 8, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase',
      color: sortField === field ? '#4ec9f0' : '#3a5575',
      padding: '8px 10px', textAlign: 'left', borderBottom: '1px solid #1c2b3a',
      whiteSpace: 'nowrap', cursor: 'pointer', userSelect: 'none',
      background: '#0a1018', width: w,
    }}>
      {label}{sortField === field ? (sortAsc ? ' ↑' : ' ↓') : ''}
    </th>
  )

  const tdStyle = (extra = {}) => ({
    padding: '0 10px', borderBottom: '1px solid #0d1117',
    verticalAlign: 'middle', height: 36, ...extra,
  })

  /* shared dropdown arrow via background-image */
  const selWithArrow = (color = '#3a5575') => ({
    ...CELL_SEL,
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='4'%3E%3Cpath d='M0 0l4 4 4-4z' fill='${encodeURIComponent(color)}'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat', backgroundPosition: 'right 2px center',
    paddingRight: 14,
  })

  return (
    <div style={{ marginTop: 20 }}>
      <style>{`
        .txn-row { transition: background 0.1s; }
        .txn-row:hover { background: rgba(78,201,240,0.04) !important; }
        .txn-row:hover .cell-val { color: #c8d8e8 !important; border-bottom: 1px dashed #2a4060 !important; }
        .txn-row:hover .edit-hint { opacity: 1 !important; }
        .txn-row:hover td:first-child { border-left: 2px solid #1c3a50; }
        .txn-row td:first-child { border-left: 2px solid transparent; transition: border-color 0.1s; }
        .cell-val { border-bottom: 1px solid transparent; transition: border-color 0.1s, color 0.1s; padding-bottom: 1px; }
        .edit-hint { opacity: 0; transition: opacity 0.15s; }
      `}</style>

      {/* ── Section divider ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
        <div style={{ flex: 1, height: 1, background: 'linear-gradient(to right, transparent, #1c2b3a)' }} />
        <div style={{
          fontSize: 10, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase',
          color: '#4ec9f0', padding: '4px 16px',
          border: '1px solid #1c2b3a', borderRadius: 20, background: '#0d1117',
        }}>Transaction Tracker</div>
        <div style={{ flex: 1, height: 1, background: 'linear-gradient(to left, transparent, #1c2b3a)' }} />
      </div>

      {/* ── Stat strip ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 8, marginBottom: 10 }}>
        {CATEGORY_LIST.map(cat => (
          <div key={cat} onClick={() => setFilterCat(f => f === cat ? 'All' : cat)} style={{
            ...CARD, padding: '10px 14px',
            borderLeft: `3px solid ${CAT_COLOR[cat]}`,
            cursor: 'pointer',
            opacity: filterCat !== 'All' && filterCat !== cat ? 0.35 : 1,
            transition: 'opacity 0.15s',
            outline: filterCat === cat ? `1px solid ${CAT_COLOR[cat]}55` : 'none',
          }}>
            <div style={{ fontSize: 8, color: '#3a5575', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 5 }}>{cat}</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: CAT_COLOR[cat] }}>{fmt(catTotals[cat])}</div>
            <div style={{ fontSize: 9, color: '#3a5575', marginTop: 3 }}>
              {monthTxns.filter(t => t.category === cat).length} txns
            </div>
          </div>
        ))}
      </div>

      {/* ── Main table card ── */}
      <div style={{ ...CARD, padding: '0', overflow: 'hidden' }}>

        {/* toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', borderBottom: '1px solid #1c2b3a', flexWrap: 'wrap' }}>
          <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.5, color: '#b8c8d8', textTransform: 'uppercase' }}>
            {MONTHS[mIdx]} {year}
          </span>
          <input style={{ ...INP, width: 200 }} placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} />
          {filterCat !== 'All' && (
            <span onClick={() => setFilterCat('All')} style={{
              fontSize: 9, padding: '3px 10px', borderRadius: 12, cursor: 'pointer',
              background: CAT_COLOR[filterCat] + '22', color: CAT_COLOR[filterCat],
              border: `1px solid ${CAT_COLOR[filterCat]}55`, fontWeight: 700, letterSpacing: 1,
            }}>{filterCat} ×</span>
          )}
          <span style={{ fontSize: 9, color: '#3a5575' }}>Click any row to edit</span>
          <span style={{ fontSize: 9, color: '#3a5575', marginLeft: 'auto' }}>{displayed.length} logged</span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 680 }}>
            <thead>
              <tr>
                <TH field="date"        label="Date"         w={110} />
                <TH field="amount"      label="Amount"       w={100} />
                <TH field="subCategory" label="Sub-Category" w={180} />
                <TH field="category"    label="Category"     w={150} />
                <th style={{ fontSize: 8, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: '#3a5575', padding: '8px 10px', textAlign: 'left', borderBottom: '1px solid #1c2b3a', background: '#0a1018' }}>Description</th>
                <th style={{ borderBottom: '1px solid #1c2b3a', background: '#0a1018', width: 30 }} />
              </tr>
            </thead>

            <tbody>
              {/* ── Logged (saved) rows ── */}
              {displayed.length === 0 && pending.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '28px 0', color: '#3a5575', fontSize: 11 }}>
                  No transactions for {MONTHS[mIdx]} {year}
                </td></tr>
              )}
              {displayed.map((t, i) => {
                const isEditing = editingId === t.id
                return (
                  <tr key={t.id} className={isEditing ? '' : 'txn-row'} style={{
                    borderBottom: '1px solid #0d1117',
                    background: isEditing ? '#0f1d2a' : i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.012)',
                    outline: isEditing ? '1px solid #1c3a50' : 'none',
                    outlineOffset: -1,
                  }}>

                    {/* Date */}
                    <td style={tdStyle()}>
                      {isEditing
                        ? <input type="date" value={editDraft.date} style={{ ...CELL_INP, colorScheme:'dark', fontSize:10 }}
                            onChange={e => setDraftField('date', e.target.value)} onKeyDown={editKeyDown} />
                        : <span className="cell-val" style={{ fontSize:10, color:'#3a5575', cursor:'text' }} onClick={() => startEdit(t)}>{t.date}</span>
                      }
                    </td>

                    {/* Amount */}
                    <td style={tdStyle()}>
                      {isEditing
                        ? <input type="number" min="0" step="0.01" value={editDraft.amount}
                            placeholder={`0.00 ${(CURRENCIES.find(c=>c.code===currency)||CURRENCIES[0]).symbol}`}
                            style={{ ...CELL_INP, fontSize:11, fontWeight:600 }}
                            onChange={e => setDraftField('amount', e.target.value)} onKeyDown={editKeyDown} />
                        : <span className="cell-val" style={{ fontSize:10, fontWeight:600, cursor:'text', color: t.category==='Income'?'#00c896':'#b8c8d8' }}
                            onClick={() => startEdit(t)}>
                            {t.category==='Income'?'+':'-'}{fmt(t.amount)}
                          </span>
                      }
                    </td>

                    {/* Sub-Category */}
                    <td style={tdStyle()}>
                      {isEditing
                        ? <select value={editDraft.subCategory} style={selWithArrow('#3a5575')}
                            onChange={e => setDraftField('subCategory', e.target.value)} onKeyDown={editKeyDown}>
                            <option value="">— Select —</option>
                            {(subOpts[editDraft.category]||[]).map(s => <option key={s} value={s} style={{ background:'#111927' }}>{s}</option>)}
                          </select>
                        : <span className="cell-val" style={{ fontSize:10, color:'#b8c8d8', cursor:'text' }} onClick={() => startEdit(t)}>{t.subCategory}</span>
                      }
                    </td>

                    {/* Category */}
                    <td style={tdStyle()}>
                      {isEditing
                        ? <select value={editDraft.category} style={selWithArrow(CAT_COLOR[editDraft.category])}
                            onChange={e => setDraftField('category', e.target.value)} onKeyDown={editKeyDown}>
                            {CATEGORY_LIST.map(c => <option key={c} value={c} style={{ background:'#111927', color:CAT_COLOR[c] }}>{c}</option>)}
                          </select>
                        : <span style={{ cursor:'pointer' }} onClick={() => startEdit(t)}>
                            <span style={{
                              background: CAT_COLOR[t.category]+'1a', color: CAT_COLOR[t.category],
                              border:`1px solid ${CAT_COLOR[t.category]}44`,
                              borderRadius:3, padding:'2px 8px', fontSize:8, fontWeight:700, letterSpacing:1,
                            }}>{t.category.toUpperCase()}</span>
                          </span>
                      }
                    </td>

                    {/* Description */}
                    <td style={tdStyle()}>
                      {isEditing
                        ? <input placeholder="Note…" value={editDraft.description}
                            style={{ ...CELL_INP, color:'#3a5575' }}
                            onChange={e => setDraftField('description', e.target.value)} onKeyDown={editKeyDown} />
                        : <span className="cell-val" style={{ fontSize:10, color:'#3a5575', cursor:'text', maxWidth:200, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', display:'block' }}
                            onClick={() => startEdit(t)}>{t.description}</span>
                      }
                    </td>

                    {/* Action buttons */}
                    <td style={tdStyle({ textAlign:'center', whiteSpace:'nowrap', width:52 })}>
                      {isEditing ? (
                        <span style={{ display:'flex', gap:4, justifyContent:'center' }}>
                          <button onClick={saveEdit} title="Save (Enter)" style={{ background:'none', border:'none', cursor:'pointer', fontSize:13, color:'#00c896', padding:0 }}>✓</button>
                          <button onClick={cancelEdit} title="Cancel (Esc)" style={{ background:'none', border:'none', cursor:'pointer', fontSize:12, color:'#e84474', padding:0 }}>✕</button>
                        </span>
                      ) : (
                        <span style={{ display:'flex', gap:4, justifyContent:'center' }}>
                          <button onClick={() => startEdit(t)} title="Edit row" className="edit-hint" style={{ background:'none', border:'none', cursor:'pointer', fontSize:11, color:'#4ec9f0', padding:0, opacity:0 }}>✎</button>
                          <Del onClick={() => onDelTxn(t.id)} />
                        </span>
                      )}
                    </td>

                  </tr>
                )
              })}

              {/* ── Pending (editable) rows ── */}
              {pending.map((row, i) => {
                const isReady = row.date && row.amount && row.subCategory
                return (
                  <tr key={row._key} style={{
                    borderBottom: '1px solid #1c2b3a',
                    background: '#0f1d2a',
                    outline: isReady ? '1px solid #1c3a50' : 'none',
                    outlineOffset: -1,
                  }}>

                    {/* Date */}
                    <td style={tdStyle()}>
                      <input
                        type="date"
                        value={row.date}
                        style={{ ...CELL_INP, colorScheme: 'dark', fontSize: 10 }}
                        onChange={e => setPendingField(row._key, 'date', e.target.value)}
                        onKeyDown={e => handleKeyDown(e, row._key)}
                      />
                    </td>

                    {/* Amount */}
                    <td style={tdStyle()}>
                      <input
                        type="number" min="0" step="0.01"
                        placeholder={`0.00 ${(CURRENCIES.find(c=>c.code===currency)||CURRENCIES[0]).symbol}`}
                        value={row.amount}
                        style={{ ...CELL_INP, fontSize: 11, fontWeight: 600 }}
                        onChange={e => setPendingField(row._key, 'amount', e.target.value)}
                        onKeyDown={e => handleKeyDown(e, row._key)}
                      />
                    </td>

                    {/* Sub-Category — dropdown populated from budget db */}
                    <td style={tdStyle()}>
                      <select
                        value={row.subCategory}
                        style={selWithArrow('#3a5575')}
                        onChange={e => setPendingField(row._key, 'subCategory', e.target.value)}
                        onKeyDown={e => handleKeyDown(e, row._key)}
                      >
                        <option value="">— Select —</option>
                        {(subOpts[row.category] || []).map(s => (
                          <option key={s} value={s} style={{ background: '#111927' }}>{s}</option>
                        ))}
                      </select>
                    </td>

                    {/* Category */}
                    <td style={tdStyle()}>
                      <select
                        value={row.category}
                        style={selWithArrow(CAT_COLOR[row.category])}
                        onChange={e => setPendingField(row._key, 'category', e.target.value)}
                        onKeyDown={e => handleKeyDown(e, row._key)}
                      >
                        {CATEGORY_LIST.map(c => (
                          <option key={c} value={c} style={{ background: '#111927', color: CAT_COLOR[c] }}>{c}</option>
                        ))}
                      </select>
                    </td>

                    {/* Description */}
                    <td style={tdStyle()}>
                      <input
                        placeholder="Note…"
                        value={row.description}
                        style={{ ...CELL_INP, color: '#3a5575' }}
                        onChange={e => setPendingField(row._key, 'description', e.target.value)}
                        onKeyDown={e => handleKeyDown(e, row._key)}
                      />
                    </td>

                    {/* Commit button */}
                    <td style={tdStyle({ textAlign: 'center' })}>
                      <button onClick={() => commitRow(row._key)} style={{
                        background: 'none', border: 'none', cursor: isReady ? 'pointer' : 'default',
                        fontSize: 13, color: isReady ? '#00c896' : '#1c2b3a',
                        lineHeight: 1, padding: 0,
                      }} title="Save row (or press Enter)">✓</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>

            {/* ── Footer: + Add row ── */}
            <tfoot>
              <tr style={{ borderTop: '1px solid #1c2b3a' }}>
                <td colSpan={6}>
                  <button onClick={addBlankRow} style={{
                    width: '100%', padding: '9px 0',
                    background: 'transparent', border: 'none',
                    color: '#3a5575', fontSize: 11, fontWeight: 700,
                    letterSpacing: 1, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  }}>
                    <span style={{ fontSize: 14, lineHeight: 1 }}>+</span> Add row
                  </button>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  )
}

/* ── Allocation pie card with Budget/Real dropdown ───────────────── */
const AllocCard = ({ allocBudget, allocReal, currency='USD' }) => {
  const fmt = v => fmtC(v, currency)
  const [mode, setMode] = useState('budget')
  const data = mode === 'budget' ? allocBudget : allocReal
  const total = data.reduce((s,d)=>s+d.pct,0) || 1
  const largest = [...data].sort((a,b)=>b.pct-a.pct)[0]

  const ddStyle = {
    background:'#0d1117', border:'1px solid #1c2b3a', borderRadius:3,
    color:'#00d4b8', fontFamily:'inherit', fontSize:8, fontWeight:700,
    letterSpacing:1, textTransform:'uppercase',
    padding:'2px 18px 2px 6px', cursor:'pointer', outline:'none',
    appearance:'none', WebkitAppearance:'none',
    backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='7' height='4'%3E%3Cpath d='M0 0l3.5 4L7 0z' fill='%2300d4b8'/%3E%3C/svg%3E")`,
    backgroundRepeat:'no-repeat', backgroundPosition:'right 5px center',
  }

  return (
    <div style={{ ...CARD, flex:1 }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:6, marginBottom:8 }}>
        <div style={{ ...LABEL, color:'#00d4b8' }}>Allocation Summary</div>
        <select style={ddStyle} value={mode} onChange={e=>setMode(e.target.value)}>
          <option value="budget">Budget</option>
          <option value="real">Real</option>
        </select>
      </div>
      <div style={{ display:'flex', alignItems:'center' }}>
        {/* legend — all items on left as colour dot + name + pct */}
        <div style={{ display:'flex', flexDirection:'column', gap:6, fontSize:9, width:86, flexShrink:0 }}>
          {data.map(d => (
            <div key={d.name} style={{ display:'flex', alignItems:'center', gap:5 }}>
              <div style={{ width:7, height:7, background:d.color, borderRadius:1, flexShrink:0 }} />
              <div>
                <div style={{ color:'#3a5575', lineHeight:1.2, whiteSpace:'nowrap' }}>{d.name}</div>
                <div style={{ color:'#b8c8d8', fontWeight:700 }}>{d.pct}%</div>
              </div>
            </div>
          ))}
        </div>
        {/* bigger pie */}
        <div style={{ flex:1, display:'flex', justifyContent:'center' }}>
          <PieChart width={160} height={165}>
            <Pie data={data} cx={78} cy={80} outerRadius={76} dataKey="pct" paddingAngle={1} startAngle={90} endAngle={-270}>
              {data.map((d,i) => <Cell key={i} fill={d.color} />)}
            </Pie>
            <Tooltip contentStyle={{ background:'#111927', border:'1px solid #1c2b3a', fontSize:11 }} formatter={(v,n)=>[`${v}%`,n]} />
          </PieChart>
        </div>
      </div>
    </div>
  )
}

/* ── Per-category breakdown donut with dropdown ───────────────────── */
const BREAKDOWN_CATS = [
  { label:'Income',        txCat:'Income',        dbKey:'income',        nameKey:'source',  budgetKey:'expected', color:'#f5c842' },
  { label:'Expenses',      txCat:'Expenses',      dbKey:'expenses',      nameKey:'sub',     budgetKey:'budget',   color:'#00c896' },
  { label:'Bills',         txCat:'Bills',         dbKey:'bills',         nameKey:'sub',     budgetKey:'budget',   color:'#a78bfa' },
  { label:'Savings',       txCat:'Savings',       dbKey:'savings',       nameKey:'sub',     budgetKey:'budget',   color:'#38bdf8' },
  { label:'Debts',         txCat:'Debts',         dbKey:'debts',         nameKey:'sub',     budgetKey:'budget',   color:'#e84474' },
  { label:'Subscriptions', txCat:'Subscriptions', dbKey:'subscriptions', nameKey:'sub',     budgetKey:'budget',   color:'#fb923c' },
]

const BreakdownCard = ({ db, txns, currency='USD' }) => {
  const fmt = v => fmtC(v, currency)
  const [catIdx, setCatIdx] = useState(1) // default Expenses
  const cat = BREAKDOWN_CATS[catIdx]

  const rows = db[cat.dbKey] || []

  // build real map from transactions
  const realMap = {}
  txns.filter(t=>t.category===cat.txCat).forEach(t => {
    realMap[t.subCategory] = (realMap[t.subCategory]||0) + t.amount
  })

  const donutData = rows.map(r => {
    const name = r[cat.nameKey]
    const val  = realMap[name] || 0
    return { name, val }
  }).filter(d=>d.val>0)

  // if no real data yet, show budget allocation instead
  const useBudget = donutData.length === 0
  const displayData = useBudget
    ? rows.map(r => ({ name: r[cat.nameKey], val: r[cat.budgetKey]||0 })).filter(d=>d.val>0)
    : donutData

  const total = displayData.reduce((s,d)=>s+d.val,0) || 1

  // generate shades of the category colour
  const hexToRgb = h => { const r=parseInt(h.slice(1,3),16),g=parseInt(h.slice(3,5),16),b=parseInt(h.slice(5,7),16); return [r,g,b] }
  const shadeColor = (hex, idx, total) => {
    const [r,g,b] = hexToRgb(hex)
    const factor = 0.5 + 0.5*(total<=1?1:idx/(total-1))
    return `rgb(${Math.round(r*factor)},${Math.round(g*factor)},${Math.round(b*factor)})`
  }
  const coloured = displayData.map((d,i) => ({ ...d, color: shadeColor(cat.color, i, displayData.length) }))

  const half = Math.ceil(coloured.length/2)

  const ddStyle = {
    background:'#0d1117', border:'1px solid #1c2b3a', borderRadius:3,
    color:'#f5c842', fontFamily:'inherit', fontSize:8, fontWeight:700,
    letterSpacing:1, textTransform:'uppercase',
    padding:'2px 18px 2px 6px', cursor:'pointer', outline:'none',
    appearance:'none', WebkitAppearance:'none',
    backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='7' height='4'%3E%3Cpath d='M0 0l3.5 4L7 0z' fill='%23f5c842'/%3E%3C/svg%3E")`,
    backgroundRepeat:'no-repeat', backgroundPosition:'right 5px center',
  }

  return (
    <div style={CARD}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:6, marginBottom:10 }}>
        <div style={{ ...LABEL, color:'#f5c842' }}>Breakdown</div>
        <select style={ddStyle} value={catIdx} onChange={e=>setCatIdx(Number(e.target.value))}>
          {BREAKDOWN_CATS.map((c,i)=><option key={c.label} value={i} style={{ background:'#111927' }}>{c.label}</option>)}
        </select>
        {useBudget && displayData.length>0 && <span style={{ fontSize:8, color:'#3a5575', fontStyle:'italic' }}>budget</span>}
      </div>
      {displayData.length === 0 ? (
        <div style={{ textAlign:'center', color:'#3a5575', fontSize:10, paddingTop:20 }}>No data yet</div>
      ) : (
        <div style={{ display:'flex', alignItems:'center' }}>
          {/* legend */}
          <div style={{ display:'flex', flexDirection:'column', gap:5, fontSize:9, width:82, flexShrink:0 }}>
            {coloured.map(d => (
              <div key={d.name} style={{ display:'flex', alignItems:'center', gap:4 }}>
                <div style={{ width:7, height:7, background:d.color, borderRadius:1, flexShrink:0 }} />
                <div>
                  <div style={{ color:'#3a5575', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:72 }}>{d.name}</div>
                  <div style={{ color:d.color, fontWeight:700 }}>{Math.round((d.val/total)*100)}%</div>
                </div>
              </div>
            ))}
          </div>
          {/* bigger donut */}
          <div style={{ flex:1, display:'flex', justifyContent:'center' }}>
            <PieChart width={150} height={155}>
              <Pie data={coloured} cx={73} cy={75} innerRadius={38} outerRadius={70} dataKey="val" paddingAngle={1} startAngle={90} endAngle={-270}>
                {coloured.map((d,i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background:'#111927', border:'1px solid #1c2b3a', fontSize:10 }} formatter={(v,n)=>[fmt(v),n]} />
            </PieChart>
          </div>
        </div>
      )}
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════════
   ROOT APP
═══════════════════════════════════════════════════════════════════ */
export default function App() {
  const [mIdx, setMIdx] = useState(0)
  const [year, setYear] = useState(2024)
  const [db, setDb]     = useState(load)
  const [rates, setRates] = useState({ ...LIVE_RATES })
  const currency = db.currency || 'USD'
  const initialBalance = db.initialBalance ?? 164
  const curSymbol = (CURRENCIES.find(c=>c.code===currency)||CURRENCIES[0]).symbol
  const fmt = (usdVal) => fmtC(usdVal, currency)

  /* poll live rates every 60s */
  React.useEffect(() => {
    const fetchRates = async () => {
      try {
        const r = await fetch('https://open.er-api.com/v6/latest/USD')
        const j = await r.json()
        if (j.rates) {
          const filtered = Object.fromEntries(Object.entries(j.rates).filter(([k])=>CURRENCIES.some(c=>c.code===k)))
          LIVE_RATES = { ...LIVE_RATES, ...filtered }
          setRates({ ...LIVE_RATES })
        }
      } catch {}
    }
    fetchRates()
    const id = setInterval(fetchRates, 60000)
    return () => clearInterval(id)
  }, [])

  const persist = newDb => { setDb(newDb); save(newDb) }
  const addTxnRoot = row => setDb(prev => { const next = { ...prev, transactions: [...(prev.transactions||[]), row] }; save(next); return next })
  const delTxnRoot = id  => setDb(prev => { const next = { ...prev, transactions: (prev.transactions||[]).filter(t => t.id !== id) }; save(next); return next })
  const editTxnRoot = (id, patch) => setDb(prev => { const next = { ...prev, transactions: (prev.transactions||[]).map(t => t.id === id ? { ...t, ...patch } : t) }; save(next); return next })

  const addRow    = (key, row)        => persist({ ...db, [key]: [...db[key], row] })
  const deleteRow = (key, id)         => persist({ ...db, [key]: db[key].filter(r => r.id !== id) })
  const editRow   = (key, id, patch)  => persist({ ...db, [key]: db[key].map(r => r.id === id ? { ...r, ...patch } : r) })

  const lastDay    = useMemo(() => monthEnd(mIdx, year), [mIdx, year])
  const startLabel = `${MONTHS[mIdx]} 01, ${year}`
  const endLabel   = `${MONTHS[mIdx]} ${pad(lastDay)}, ${year}`

  return (
    <div style={{ padding:'14px', maxWidth:1600, margin:'0 auto', background:'#0d1117', minHeight:'100vh' }}>

      {/* ════ BUDGET DASHBOARD ══════════════════════════════════════════ */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8 }}>

        {/* CARD 1 — Date + editable initial balance */}
        {(() => {
          const txns = db.transactions || []
          const totalIncome = txns.filter(t=>t.category==='Income').reduce((s,t)=>s+t.amount,0)
          const totalSpend  = txns.filter(t=>t.category!=='Income').reduce((s,t)=>s+t.amount,0)
          const finalBal    = initialBalance + totalIncome - totalSpend
          const [editingBal, setEditingBal] = useState(false)
          const [balInput, setBalInput]     = useState(String(initialBalance))
          const commitBal = () => {
            const v = parseFloat(balInput)
            if (!isNaN(v)) persist({ ...db, initialBalance: toUSD(v, currency) })
            setEditingBal(false)
          }
          return (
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
                {/* Initial Balance — editable */}
                <div>
                  <div style={LABEL}>Initial Balance</div>
                  <div style={{ marginTop:4, display:'flex', alignItems:'baseline', gap:4 }}>
                    <span style={{ fontSize:11, color:'#3a5575' }}>{curSymbol}</span>
                    {editingBal
                      ? <input autoFocus type="number" value={balInput}
                          onChange={e=>setBalInput(e.target.value)}
                          onBlur={commitBal}
                          onKeyDown={e=>{ if(e.key==='Enter') commitBal(); if(e.key==='Escape') setEditingBal(false) }}
                          style={{ background:'transparent', border:'none', borderBottom:'1px solid #4ec9f0', outline:'none', color:'#4ec9f0', fontSize:17, fontWeight:700, width:90, fontFamily:'inherit' }} />
                      : <span style={{ fontSize:17, fontWeight:700, color:'#b8c8d8', cursor:'text', borderBottom:'1px dashed #2a4060' }}
                          onClick={()=>{ setBalInput(String(Number(cvt(initialBalance, currency).toFixed(2)))); setEditingBal(true) }}>
                          {fmt(initialBalance)}
                        </span>
                    }
                    {!editingBal && <span style={{ fontSize:8, color:'#3a5575', marginLeft:2 }}>✎</span>}
                  </div>
                </div>
                {/* Final Balance — auto-calculated */}
                <div style={{ paddingLeft:20, borderLeft:'1px solid #1c2b3a' }}>
                  <div style={LABEL}>Final Balance</div>
                  <div style={{ marginTop:4, display:'flex', alignItems:'baseline', gap:4 }}>
                    <span style={{ fontSize:11, color:'#3a5575' }}>{curSymbol}</span>
                    <span style={{ fontSize:17, fontWeight:700, color: finalBal >= 0 ? '#b8c8d8' : '#e84474' }}>
                      {fmt(finalBal)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )
        })()}

        {/* CARDS 2+3 — Currency dropdown + live Totals */}
        {(() => {
          const txns = db.transactions || []
          const totalReceived = txns.filter(t=>t.category==='Income').reduce((s,t)=>s+t.amount,0)
          const totalSpent    = txns.filter(t=>t.category!=='Income').reduce((s,t)=>s+t.amount,0)
          const diff          = totalReceived - totalSpent
          return (
            <div style={{ display:'flex', gap:8 }}>
              {/* Currency card */}
              <div style={{ ...CARD, display:'flex', flexDirection:'column', justifyContent:'center', gap:14, flex:'0 0 auto', minWidth:130 }}>
                <div>
                  <div style={{ ...LABEL, marginBottom:6 }}>Currency</div>
                  <select
                    value={currency}
                    onChange={e => persist({ ...db, currency: e.target.value })}
                    style={{ ...SELECT_STYLE, width:'100%', fontSize:11, color:'#b8c8d8', fontStyle:'normal', fontWeight:600 }}>
                    {CURRENCIES.map(c => <option key={c.code} value={c.code} style={{ background:'#111927' }}>{c.symbol} {c.code}</option>)}
                  </select>
                </div>
                <div>
                  <div style={{ ...LABEL, marginBottom:6 }}>Period</div>
                  <div style={{ fontSize:11, lineHeight:1.8 }}>
                    <span style={{ color:'#3a5575' }}>START </span><span style={{ color:'#b8c8d8' }}>{mIdx+1}/1/{year}</span><br/>
                    <span style={{ color:'#3a5575' }}>END </span><span style={{ color:'#b8c8d8' }}>{mIdx+1}/{lastDay}/{year}</span>
                  </div>
                </div>
              </div>
              {/* Totals card */}
              <div style={{ ...CARD, display:'flex', alignItems:'stretch', flex:1 }}>
                <div style={{ flex:1, display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center', paddingRight:16, borderRight:'1px solid #1c2b3a', textAlign:'center' }}>
                  <div style={{ ...LABEL, marginBottom:8 }}>Total Money Received</div>
                  <div style={{ fontSize:26, fontWeight:700, color:'#ffffff', lineHeight:1 }}>{fmt(totalReceived)}</div>
                </div>
                <div style={{ flex:1, display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center', paddingLeft:16, textAlign:'center' }}>
                  <div style={{ ...LABEL, marginBottom:8 }}>Total Money Spent</div>
                  <div style={{ fontSize:26, fontWeight:700, color:'#ffffff', lineHeight:1 }}>{fmt(totalSpent)}</div>
                  {diff !== 0 && <div style={{ fontSize:11, color: diff>0?'#00c896':'#e84474', marginTop:6 }}>
                    {diff>0?'▲ +':'▼ '}{fmt(Math.abs(diff))}
                  </div>}
                </div>
              </div>
            </div>
          )
        })()}

        {/* CARD 4 — Income vs Total Expenses (live) */}
        {(() => {
          const txns = db.transactions || []
          const totalIncome = txns.filter(t=>t.category==='Income').reduce((s,t)=>s+t.amount,0)
          const totalSpent  = txns.filter(t=>t.category!=='Income').reduce((s,t)=>s+t.amount,0)
          const maxVal      = Math.max(totalIncome, totalSpent, 1)
          const incPct      = (totalIncome / maxVal) * 100
          const expPct      = (totalSpent  / maxVal) * 100
          const ticks       = [0, Math.round(maxVal*0.25/1000)*1000, Math.round(maxVal*0.5/1000)*1000, Math.round(maxVal*0.75/1000)*1000, Math.round(maxVal/1000)*1000]
          return (
            <div style={CARD}>
              <div style={{ ...LABEL, textAlign:'center', marginBottom:10, color:'#00c896' }}>Total Income vs Total Expenses</div>
              <div style={{ display:'flex', flexDirection:'column', gap:5, marginBottom:10 }}>
                {[['INCOME','#00c896',totalIncome],['EXPENSES','#e84474',totalSpent]].map(([l,c,v]) => (
                  <div key={l}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:3 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:9, color:'#3a5575' }}>
                        <div style={{ width:8, height:8, background:c, borderRadius:1 }} />{l}
                      </div>
                      <span style={{ fontSize:9, color:c, fontWeight:700 }}>{fmt(v)}</span>
                    </div>
                    <div style={{ height:16, background:'#0d1117', borderRadius:2, overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${l==='INCOME'?incPct:expPct}%`, background:c, borderRadius:2, transition:'width 0.4s' }} />
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:8, color:'#3a5575' }}>
                {ticks.map(v => <span key={v}>{v===0?'0':v>=1000?`${v/1000}k`:v}</span>)}
              </div>
            </div>
          )
        })()}

        {/* CARD 5 — Budget vs Real (live, ComposedChart) */}
        {(() => {
          const txns = db.transactions || []
          const liveBarData = [
            { name:'EXPENSES',      budget: db.expenses.reduce((s,r)=>s+r.budget,0),      real: txns.filter(t=>t.category==='Expenses').reduce((s,t)=>s+t.amount,0) },
            { name:'BILLS',         budget: db.bills.reduce((s,r)=>s+r.budget,0),         real: txns.filter(t=>t.category==='Bills').reduce((s,t)=>s+t.amount,0) },
            { name:'SAVINGS',       budget: db.savings.reduce((s,r)=>s+r.budget,0),       real: txns.filter(t=>t.category==='Savings').reduce((s,t)=>s+t.amount,0) },
            { name:'DEBTS',         budget: db.debts.reduce((s,r)=>s+r.budget,0),         real: txns.filter(t=>t.category==='Debts').reduce((s,t)=>s+t.amount,0) },
            { name:'SUBSCRIPTIONS', budget: db.subscriptions.reduce((s,r)=>s+r.budget,0), real: txns.filter(t=>t.category==='Subscriptions').reduce((s,t)=>s+t.amount,0) },
          ]
          const maxVal = Math.max(...liveBarData.flatMap(d=>[d.budget,d.real]), 1)
          const ceil = Math.ceil(maxVal/2500)*2500
          const yTicks = [0, ceil*0.25, ceil*0.5, ceil*0.75, ceil].map(v=>Math.round(v))
          return (
            <div style={CARD}>
              <div style={{ ...LABEL, textAlign:'center', color:'#4ec9f0', marginBottom:6 }}>Budget vs Real</div>
              <div style={{ display:'flex', gap:18, justifyContent:'center', alignItems:'center', marginBottom:4 }}>
                <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:9, color:'#3a5575' }}>
                  <div style={{ width:12, height:8, background:'#38bdf8', borderRadius:2 }} /> REAL
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:9, color:'#3a5575' }}>
                  <div style={{ width:16, height:10, background:'#4a3fa0', opacity:0.5, borderRadius:2, border:'1px dashed #7060b8' }} /> BUDGET
                </div>
              </div>
              <ResponsiveContainer width="100%" height={185}>
                <ComposedChart data={liveBarData} barCategoryGap="10%" barGap={0} margin={{ top:4, right:4, left:0, bottom:4 }}>
                  <defs>
                    <linearGradient id="budgetFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"   stopColor="#6050c0" stopOpacity={0.55} />
                      <stop offset="100%" stopColor="#2a1f70" stopOpacity={0.25} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" tick={{ fill:'#3a5070', fontSize:8 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill:'#3a5070', fontSize:8 }} axisLine={false} tickLine={false}
                    ticks={yTicks} tickFormatter={v => v===0?'0':`${(v/1000).toFixed(v>=2500&&v%2500===0?0:1)}k`} />
                  <Tooltip contentStyle={{ background:'#111927', border:'1px solid #1c2b3a', fontSize:11 }}
                    formatter={(v,n) => [`$${Math.round(v).toLocaleString()}`, n]} />
                  <ReferenceLine y={0} stroke="#1e2d3e" />
                  {/* Budget — full-width translucent bar (background) with dashed border */}
                  <Bar dataKey="budget" name="Budget" fill="url(#budgetFill)" stroke="#7060b8" strokeWidth={1} strokeDasharray="4 2" radius={[2,2,0,0]} isAnimationActive={false} />
                  {/* Real — solid narrower bar layered on top */}
                  <Bar dataKey="real" name="Real" fill="#38bdf8" radius={[2,2,0,0]} maxBarSize={32} isAnimationActive={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )
        })()}

        {/* CARDS 6+7 — Allocation (with dropdown) + Left to Budget/Spend (live) */}
        {(() => {
          const txns = db.transactions || []
          const CAT_SPEND = [
            { name:'EXPENSES',      color:'#00d4b8', budget: db.expenses.reduce((s,r)=>s+r.budget,0),      real: txns.filter(t=>t.category==='Expenses').reduce((s,t)=>s+t.amount,0) },
            { name:'BILLS',         color:'#5b6ee8', budget: db.bills.reduce((s,r)=>s+r.budget,0),         real: txns.filter(t=>t.category==='Bills').reduce((s,t)=>s+t.amount,0) },
            { name:'SAVINGS',       color:'#f5c842', budget: db.savings.reduce((s,r)=>s+r.budget,0),       real: txns.filter(t=>t.category==='Savings').reduce((s,t)=>s+t.amount,0) },
            { name:'DEBTS',         color:'#9b7fe8', budget: db.debts.reduce((s,r)=>s+r.budget,0),         real: txns.filter(t=>t.category==='Debts').reduce((s,t)=>s+t.amount,0) },
            { name:'SUBSCRIPTI.',   color:'#e84474', budget: db.subscriptions.reduce((s,r)=>s+r.budget,0), real: txns.filter(t=>t.category==='Subscriptions').reduce((s,t)=>s+t.amount,0) },
          ]
          const totalBudget   = CAT_SPEND.reduce((s,c)=>s+c.budget,0) || 1
          const totalReal     = CAT_SPEND.reduce((s,c)=>s+c.real,0)   || 1
          const incomeBudget  = db.income.reduce((s,r)=>s+r.expected,0)
          const incomeReal    = txns.filter(t=>t.category==='Income').reduce((s,t)=>s+t.amount,0)
          const leftToBudget  = incomeBudget - CAT_SPEND.reduce((s,c)=>s+c.budget,0)
          const leftToSpend   = incomeReal   - CAT_SPEND.reduce((s,c)=>s+c.real,0)

          const allocBudget = CAT_SPEND.map(c => ({ ...c, pct: Math.round((c.budget/totalBudget)*100) }))
          const allocReal   = CAT_SPEND.map(c => ({ ...c, pct: Math.round((c.real/totalReal)*100) }))

          return (
            <div style={{ display:'flex', gap:8 }}>
              {/* Allocation pie with dropdown */}
              <AllocCard allocBudget={allocBudget} allocReal={allocReal} currency={currency} />

              {/* Left to Budget / Left to Spend — vertical split bar */}
              <div style={{ ...CARD, flex:1, display:'flex', flexDirection:'column' }}>
                <div style={{ ...LABEL, textAlign:'center', color:'#9b7fe8', marginBottom:12 }}>Left to Budget / Left to Spend</div>
                <div style={{ flex:1, display:'flex', gap:12, justifyContent:'center', alignItems:'stretch' }}>
                  {[
                    { label:'LEFT TO BUDGET', val: leftToBudget, base: incomeBudget },
                    { label:'LEFT TO SPEND',  val: leftToSpend,  base: incomeReal   },
                  ].map(({ label, val, base }) => {
                    const isPos = val >= 0
                    const color = isPos ? '#00c896' : '#e84474'
                    const pct   = Math.min(Math.abs(val) / (Math.abs(base) || 1), 1)
                    /* top half = budget/income, bottom half = remaining/overspent */
                    const topPct    = isPos ? (1 - pct) * 50 : 50        // empty top
                    const filledPct = pct * 50                             // filled portion
                    return (
                      <div key={label} style={{ display:'flex', flexDirection:'column', alignItems:'center', flex:1 }}>
                        <div style={{ fontSize:8, fontWeight:700, letterSpacing:1.5, color:'#3a5575', textTransform:'uppercase', marginBottom:6, textAlign:'center' }}>{label}</div>
                        <div style={{ fontSize:11, fontWeight:700, color, marginBottom:6 }}>
                          {isPos?'+':''}{fmt(val)}
                        </div>
                        {/* vertical bar */}
                        <div style={{ flex:1, width:44, background:'#0a1018', borderRadius:4, border:'1px solid #1c2b3a', overflow:'hidden', position:'relative', minHeight:80 }}>
                          {/* centre divider */}
                          <div style={{ position:'absolute', left:0, right:0, top:'50%', height:1, background:'#1c2b3a', zIndex:1 }} />
                          {/* top half label */}
                          <div style={{ position:'absolute', top:4, left:0, right:0, textAlign:'center', fontSize:7, color:'#3a5575', zIndex:2 }}>BUDGET</div>
                          {/* bottom half label */}
                          <div style={{ position:'absolute', bottom:4, left:0, right:0, textAlign:'center', fontSize:7, color:'#3a5575', zIndex:2 }}>SPENT</div>
                          {/* fill — top half shows remaining, bottom half shows used */}
                          {isPos ? (
                            /* positive: fill grows up from centre */
                            <div style={{ position:'absolute', bottom:'50%', left:3, right:3, height:`${filledPct*2}%`, background:color, borderRadius:'2px 2px 0 0', opacity:0.85, transition:'height 0.4s' }} />
                          ) : (
                            /* negative: fill grows down from centre (red overspend) */
                            <div style={{ position:'absolute', top:'50%', left:3, right:3, height:`${filledPct*2}%`, background:color, borderRadius:'0 0 2px 2px', opacity:0.85, transition:'height 0.4s' }} />
                          )}
                        </div>
                        <div style={{ fontSize:8, color:'#3a5575', marginTop:5 }}>$0</div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )
        })()}

        {/* CARD 8 — Category Breakdown (live, dropdown per category) */}
        {(() => {
          const txns = db.transactions || []
          return <BreakdownCard db={db} txns={txns} currency={currency} />
        })()}

        {/* ── ROW 3: Budget Summary + Income | Expenses | Bills ── */}
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {(() => {
            // ── live Budget Summary ──────────────────────────────────
            const txns = db.transactions || []

            // total income budget = sum of expected from income rows
            const incomeBudget = db.income.reduce((s,r) => s + r.expected, 0)
            // total income real  = sum of all Income transactions
            const incomeReal   = txns.filter(t => t.category==='Income').reduce((s,t) => s + t.amount, 0)

            const cats = [
              { key:'expenses',      label:'EXPENSES',      color:'#00c896', rows: db.expenses,      txCat:'Expenses'      },
              { key:'bills',         label:'BILLS',         color:'#a78bfa', rows: db.bills,         txCat:'Bills'         },
              { key:'savings',       label:'SAVINGS',       color:'#38bdf8', rows: db.savings,       txCat:'Savings'       },
              { key:'debts',         label:'DEBTS',         color:'#e84474', rows: db.debts,         txCat:'Debts'         },
              { key:'subscriptions', label:'SUBSCRIPTIONS', color:'#fb923c', rows: db.subscriptions, txCat:'Subscriptions' },
            ]

            const totalSpendBudget = cats.reduce((s,c) => s + c.rows.reduce((ss,r) => ss + r.budget, 0), 0)

            const catRows = cats.map(c => {
              const budget = c.rows.reduce((s,r) => s + r.budget, 0)
              const real   = txns.filter(t => t.category===c.txCat).reduce((s,t) => s + t.amount, 0)
              const pctB   = totalSpendBudget > 0 ? Math.round((budget/totalSpendBudget)*100) : 0
              const pctR   = incomeReal > 0 ? Math.round((real/incomeReal)*100) : 0
              const util   = budget > 0 ? Math.round((real/budget)*100) : 0
              return { label: c.label, color: c.color, budget, real, pctB, pctR, util }
            })

            const totalBudgetSpend = catRows.reduce((s,r) => s + r.budget, 0)
            const totalRealSpend   = catRows.reduce((s,r) => s + r.real, 0)
            const amountLeftBudget = incomeBudget - totalBudgetSpend
            const amountLeftReal   = incomeReal - totalRealSpend

            const tdC = { fontSize:10, padding:'4px 6px', whiteSpace:'nowrap' }
            return (
              <div style={{ background:'#111927', border:'1px solid #1c2b3a', borderRadius:4, padding:'12px 16px', height:210, display:'flex', flexDirection:'column', overflow:'hidden' }}>
                <div style={{ fontSize:10, fontWeight:700, letterSpacing:2, textTransform:'uppercase', textAlign:'center', color:'#e84474', marginBottom:8, flexShrink:0 }}>Budget Summary</div>
                <div style={{ flex:1, overflowY:'auto' }}>
                  <table style={{ width:'100%', borderCollapse:'collapse' }}>
                    <thead>
                      <tr style={{ position:'sticky', top:0, background:'#111927', zIndex:1 }}>
                        {['Source','Budget','%','Real','%','Util'].map(h => <th key={h} style={thS}>{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {/* Income row — no Util */}
                      <tr style={{ borderBottom:'1px solid #0d1117' }}>
                        <td style={{ ...tdC, color:'#b8c8d8' }}>INCOME</td>
                        <td style={{ ...tdC, color:'#b8c8d8' }}>{fmt(incomeBudget)}</td>
                        <td style={{ ...tdC, color:'#3a5575' }}></td>
                        <td style={{ ...tdC, color:'#f5c842' }}>{fmt(incomeReal)}</td>
                        <td style={{ ...tdC, color:'#3a5575' }}></td>
                        <td style={{ ...tdC, color:'#3a5575', fontStyle:'italic', fontSize:9 }}>—</td>
                      </tr>
                      {/* Category rows */}
                      {catRows.map(r => (
                        <tr key={r.label} style={{ borderBottom:'1px solid #0d1117' }}>
                          <td style={{ ...tdC, color:'#b8c8d8' }}>{r.label}</td>
                          <td style={{ ...tdC, color:'#b8c8d8' }}>{fmt(r.budget)}</td>
                          <td style={{ ...tdC, color:'#3a5575' }}>{r.pctB}%</td>
                          <td style={{ ...tdC, color:'#b8c8d8' }}>{fmt(r.real)}</td>
                          <td style={{ ...tdC, color:'#3a5575' }}>{r.pctR}%</td>
                          <td style={{ padding:'4px 6px' }}><UtilBar pct={r.util} color={r.color} /></td>
                        </tr>
                      ))}
                      {/* Amount Left row */}
                      <tr style={{ borderBottom:'1px solid #0d1117' }}>
                        <td style={{ ...tdC, color:'#f5c842', fontWeight:700 }}>AMOUNT LEFT</td>
                        <td style={{ ...tdC, color:'#f5c842', fontWeight:700 }}>{fmt(amountLeftBudget)}</td>
                        <td style={{ ...tdC, color:'#3a5575' }}></td>
                        <td style={{ ...tdC, color: amountLeftReal < 0 ? '#e84474' : '#f5c842', fontWeight:700 }}>{fmt(amountLeftReal)}</td>
                        <td style={{ ...tdC, color: amountLeftReal < 0 ? '#e84474' : '#3a5575' }}>
                          {incomeReal > 0 ? `${Math.round((amountLeftReal/incomeReal)*100)}%` : ''}
                        </td>
                        <td style={{ ...tdC, color:'#3a5575', fontStyle:'italic', fontSize:9 }}>—</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )
          })()}
          <BudgetTable height={232} title="Income" titleColor="#f5c842" schema="income"
            rows={db.income}
            transactions={(db.transactions||[]).filter(t=>t.category==='Income')}
            onAdd={row => addRow('income', row)}
            onEdit={(id, patch) => editRow('income', id, patch)}
            onDelete={id => deleteRow('income', id)}
          
          currency={currency}
        />
        </div>

        <BudgetTable height={450} title="Expenses" titleColor="#00c896"
          rows={db.expenses}
          transactions={(db.transactions||[]).filter(t=>t.category==='Expenses')}
          onAdd={row => addRow('expenses', row)}
          onEdit={(id, patch) => editRow('expenses', id, patch)}
          onDelete={id => deleteRow('expenses', id)}
          showTotals
        
          currency={currency}
        />

        <BudgetTable height={450} title="Bills" titleColor="#a78bfa"
          rows={db.bills}
          transactions={(db.transactions||[]).filter(t=>t.category==='Bills')}
          onAdd={row => addRow('bills', row)}
          onEdit={(id, patch) => editRow('bills', id, patch)}
          onDelete={id => deleteRow('bills', id)}
          showTotals
        
          currency={currency}
        />

        {/* ── ROW 4: Savings | Debts | Subscriptions ── */}
        <BudgetTable height={450} title="Savings" titleColor="#f5c842"
          rows={db.savings}
          transactions={(db.transactions||[]).filter(t=>t.category==='Savings')}
          onAdd={row => addRow('savings', row)}
          onEdit={(id, patch) => editRow('savings', id, patch)}
          onDelete={id => deleteRow('savings', id)}
          showTotals
        
          currency={currency}
        />

        <BudgetTable height={450} title="Debts" titleColor="#e84474"
          rows={db.debts}
          transactions={(db.transactions||[]).filter(t=>t.category==='Debts')}
          onAdd={row => addRow('debts', row)}
          onEdit={(id, patch) => editRow('debts', id, patch)}
          onDelete={id => deleteRow('debts', id)}
          showTotals
        
          currency={currency}
        />

        <BudgetTable height={450} title="Subscriptions" titleColor="#38bdf8"
          rows={db.subscriptions}
          transactions={(db.transactions||[]).filter(t=>t.category==='Subscriptions')}
          onAdd={row => addRow('subscriptions', row)}
          onEdit={(id, patch) => editRow('subscriptions', id, patch)}
          onDelete={id => deleteRow('subscriptions', id)}
          showTotals
        
          currency={currency}
        />

      </div>{/* end budget grid */}

      {/* ════ TRANSACTION TRACKER — below the budget dashboard ════════ */}
      <TransactionTracker db={db} onAddTxn={addTxnRoot} onDelTxn={delTxnRoot} onEditTxn={editTxnRoot} mIdx={mIdx} year={year} currency={currency} />

    </div>
  )
}