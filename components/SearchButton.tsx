'use client'

interface Props {
  onClick: () => void
  loading: boolean
  disabled: boolean
}

export default function SearchButton({ onClick, loading, disabled }: Props) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className="relative w-full py-4 rounded-2xl font-grotesk font-bold text-base text-white overflow-hidden transition-all duration-300 group"
      style={
        disabled || loading
          ? { background: 'rgba(91,82,240,0.3)', cursor: 'not-allowed', color: 'rgba(255,255,255,0.4)' }
          : {
              background: 'linear-gradient(135deg, #5b52f0 0%, #8b5cf6 50%, #7c3aed 100%)',
              backgroundSize: '200% 200%',
              animation: 'border-march 3s ease infinite, pulse-glow 2.5s ease-in-out infinite',
            }
      }
    >
      {/* Shimmer sweep */}
      {!disabled && !loading && (
        <span
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.18) 50%, transparent 60%)',
            backgroundSize: '200% 100%',
            animation: 'shimmer 2.4s ease-in-out infinite',
          }}
        />
      )}

      {/* Top highlight line */}
      {!disabled && !loading && (
        <span className="absolute top-0 left-6 right-6 h-px rounded-full opacity-60"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)' }} />
      )}

      <span className="relative flex items-center justify-center gap-2.5">
        {loading ? (
          <>
            <span className="w-5 h-5 rounded-full border-2 border-white/20 border-t-white"
              style={{ animation: 'spin-slow 0.8s linear infinite' }} />
            <span>מחפש מחירים...</span>
          </>
        ) : (
          <>
            <span className="text-lg">🔍</span>
            <span>חפש את המחיר הכי זול</span>
            {!disabled && (
              <span className="text-white/50 text-sm group-hover:translate-x-[-3px] transition-transform">←</span>
            )}
          </>
        )}
      </span>
    </button>
  )
}
