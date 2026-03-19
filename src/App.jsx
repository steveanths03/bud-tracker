import { useState, useMemo } from 'react'

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
]

const YEARS = Array.from({ length: 10 }, (_, i) => 2020 + i)

const CURRENCIES = [
  { code: 'USD', symbol: '$',  name: 'US Dollar'        },
  { code: 'EUR', symbol: '€',  name: 'Euro'             },
  { code: 'GBP', symbol: '£',  name: 'British Pound'    },
  { code: 'JPY', symbol: '¥',  name: 'Japanese Yen'     },
  { code: 'INR', symbol: '₹',  name: 'Indian Rupee'     },
  { code: 'CAD', symbol: 'CA$',name: 'Canadian Dollar'  },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar'},
  { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc'      },
  { code: 'CNY', symbol: '¥',  name: 'Chinese Yuan'     },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'AED', symbol: 'د.إ',name: 'UAE Dirham'       },
  { code: 'MXN', symbol: 'MX$',name: 'Mexican Peso'     },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real'   },
  { code: 'KRW', symbol: '₩',  name: 'South Korean Won' },
  { code: 'ZAR', symbol: 'R',  name: 'South African Rand'},
]

const isLeap   = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
const monthEnd = (mIdx, y) => [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mIdx]
const pad      = n => String(n).padStart(2, '0')

const DD_STYLE = {
  background: '#0d1117',
  border: '1px solid #1c2b3a',
  borderRadius: 3,
  color: '#4ec9f0',
  fontFamily: 'inherit',
  fontSize: 12,
  fontWeight: 700,
  padding: '4px 24px 4px 8px',
  cursor: 'pointer',
  outline: 'none',
  appearance: 'none',
  WebkitAppearance: 'none',
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='9' height='5'%3E%3Cpath d='M0 0l4.5 5L9 0z' fill='%234ec9f0'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 7px center',
}

const LABEL = {
  fontSize: 9,
  fontWeight: 700,
  letterSpacing: 2,
  color: '#3a5575',
  textTransform: 'uppercase',
}

export default function App() {
  const [mIdx,     setMIdx]     = useState(0)
  const [year,     setYear]     = useState(2024)
  const [currency, setCurrency] = useState('USD')

  const lastDay    = useMemo(() => monthEnd(mIdx, year), [mIdx, year])
  const currSymbol = CURRENCIES.find(c => c.code === currency)?.symbol ?? '$'

  const startStr = `${mIdx + 1}/1/${year}`
  const endStr   = `${mIdx + 1}/${lastDay}/${year}`
  const dateLabel = `${MONTHS[mIdx]} 01, ${year} – ${MONTHS[mIdx]} ${pad(lastDay)}, ${year}`

  return (
    <div style={{ padding: 14, background: '#0d1117', minHeight: '100vh' }}>

      {/* TOP BAR ROW */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1.5fr 1.2fr 1.2fr 1.2fr',
        gap: 8,
      }}>

        {/* CARD 1 — Date */}
        <div style={{ background: '#111927', border: '1px solid #1c2b3a', borderRadius: 4, padding: '16px 20px' }}>

          {/* Dropdowns */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <select style={DD_STYLE} value={mIdx} onChange={e => setMIdx(Number(e.target.value))}>
              {MONTHS.map((m, i) => (
                <option key={m} value={i} style={{ background: '#111927', color: '#b8c8d8' }}>{m}</option>
              ))}
            </select>
            <select style={DD_STYLE} value={year} onChange={e => setYear(Number(e.target.value))}>
              {YEARS.map(y => (
                <option key={y} value={y} style={{ background: '#111927', color: '#b8c8d8' }}>{y}</option>
              ))}
            </select>
          </div>

          {/* Date title — nowrap so it stays on one line */}
          <div style={{ fontWeight: 700, fontStyle: 'italic', fontSize: 17, color: '#ffffff', marginBottom: 14, whiteSpace: 'nowrap' }}>
            {dateLabel}
          </div>

          {/* Divider */}
          <div style={{ borderTop: '1px solid #1c2b3a', marginBottom: 14 }} />

          {/* Balances */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={LABEL}>Initial Balance</span>
              <span style={{ fontSize: 11, color: '#3a5575' }}>$</span>
              <span style={{ fontSize: 14, fontWeight: 600, color: '#b8c8d8' }}>164.00</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={LABEL}>Final Balance</span>
              <span style={{ fontSize: 11, color: '#3a5575' }}>$</span>
              <span style={{ fontSize: 14, fontWeight: 600, color: '#b8c8d8' }}>1,097.51</span>
            </div>
          </div>

        </div>

        {/* CARD 2 — Currency */}
        <div style={{ background: '#111927', border: '1px solid #1c2b3a', borderRadius: 4, padding: '16px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 16 }}>

          {/* Currency dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #1c2b3a', paddingBottom: 12 }}>
            <span style={LABEL}>Currency</span>
            <select style={DD_STYLE} value={currency} onChange={e => setCurrency(e.target.value)}>
              {CURRENCIES.map(c => (
                <option key={c.code} value={c.code} style={{ background: '#111927', color: '#b8c8d8' }}>
                  {c.code} {c.symbol}
                </option>
              ))}
            </select>
          </div>

          {/* Start / End — driven by date card */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={LABEL}>Start</span>
            <span style={{ fontSize: 13, color: '#b8c8d8' }}>{startStr}</span>
            <span style={LABEL}>End</span>
            <span style={{ fontSize: 13, color: '#b8c8d8' }}>{endStr}</span>
          </div>

        </div>

        {/* CARD 3 — Totals */}
        <div style={{ background: '#111927', border: '1px solid #1c2b3a', borderRadius: 4, padding: '16px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>

            <div style={{ paddingRight: 16, borderRight: '1px solid #1c2b3a', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={LABEL}>Total Money Received</span>
              <span style={{ fontSize: 26, fontWeight: 700, color: '#ffffff' }}>{currSymbol}16,451.00</span>
            </div>

            <div style={{ paddingLeft: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={LABEL}>Total Money Spent</span>
              <span style={{ fontSize: 26, fontWeight: 700, color: '#ffffff' }}>{currSymbol}15,517.49</span>
            </div>

          </div>

          <div style={{ textAlign: 'center', marginTop: 10, fontSize: 12, color: '#00c896' }}>
            ▲ +{currSymbol}934
          </div>

        </div>

        {/* CARD 4 — Income vs Expenses */}
        <div style={{ background: '#111927', border: '1px solid #1c2b3a', borderRadius: 4, padding: '16px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10 }}>

          <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: 2, color: '#00c896', textTransform: 'uppercase', textAlign: 'center' }}>
            Total Income vs Total Expenses
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 9, color: '#3a5575', width: 55, textAlign: 'right', textTransform: 'uppercase', letterSpacing: 1 }}>Income</span>
            <div style={{ flex: 1, height: 14, background: '#0d1117', borderRadius: 2 }}>
              <div style={{ width: '82%', height: '100%', background: '#00c896', borderRadius: 2 }} />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 9, color: '#3a5575', width: 55, textAlign: 'right', textTransform: 'uppercase', letterSpacing: 1 }}>Expenses</span>
            <div style={{ flex: 1, height: 14, background: '#0d1117', borderRadius: 2 }}>
              <div style={{ width: '77%', height: '100%', background: '#e84474', borderRadius: 2 }} />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 8, color: '#3a5575', paddingLeft: 65 }}>
            <span>0</span><span>5,000</span><span>10,000</span><span>15,000</span><span>20,000</span>
          </div>

        </div>

      </div>
    </div>
  )
}