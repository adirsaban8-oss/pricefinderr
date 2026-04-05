'use client'

const MAX_CHARS = 200

interface Props {
  value: string
  onChange: (val: string) => void
  disabled?: boolean
}

export default function ProductDescription({ value, onChange, disabled }: Props) {
  const pct = value.length / MAX_CHARS

  return (
    <div className="relative">
      <textarea
        value={value}
        onChange={e => onChange(e.target.value.slice(0, MAX_CHARS))}
        disabled={disabled}
        placeholder="הוסף תיאור נוסף... (לא חובה) — למשל: אוזניות בלוטות, נעלי ספורט כחולות"
        rows={3}
        dir="auto"
        className="w-full rounded-xl text-sm resize-none outline-none transition-all duration-200 px-4 py-3 pb-7"
        style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.08)',
          color: '#f0f0ff',
          caretColor: '#a78bfa',
          fontFamily: 'Inter, sans-serif',
          opacity: disabled ? 0.5 : 1,
          cursor: disabled ? 'not-allowed' : 'text',
        }}
        onFocus={e => {
          e.currentTarget.style.borderColor = 'rgba(91,82,240,0.5)'
          e.currentTarget.style.boxShadow = '0 0 0 3px rgba(91,82,240,0.1)'
        }}
        onBlur={e => {
          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'
          e.currentTarget.style.boxShadow = 'none'
        }}
      />

      {/* Char counter + progress */}
      <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between">
        {/* Mini progress bar */}
        <div className="h-0.5 flex-1 max-w-[80px] rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
          <div
            className="h-full rounded-full transition-all duration-200"
            style={{
              width: `${pct * 100}%`,
              background: pct > 0.9 ? '#f87171' : pct > 0.7 ? '#fb923c' : '#5b52f0',
            }}
          />
        </div>
        <span className="text-[10px] font-medium tabular-nums"
          style={{ color: pct > 0.9 ? '#f87171' : '#4a4a6a' }}>
          {value.length}/{MAX_CHARS}
        </span>
      </div>
    </div>
  )
}
