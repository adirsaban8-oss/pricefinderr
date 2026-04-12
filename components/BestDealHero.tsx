'use client'

import { SearchResult } from '@/types'

interface Props {
  result: SearchResult
  mostExpensivePrice: number | null
}

export default function BestDealHero({ result, mostExpensivePrice }: Props) {
  const truncate = (text: string, n: number) => text.length > n ? text.slice(0, n) + '…' : text

  const savingsAmount = mostExpensivePrice && result.priceNumeric
    ? mostExpensivePrice - result.priceNumeric
    : null
  const savingsPct = mostExpensivePrice && result.priceNumeric && mostExpensivePrice > result.priceNumeric
    ? Math.round(((mostExpensivePrice - result.priceNumeric) / mostExpensivePrice) * 100)
    : null

  return (
    <div className="relative rounded-3xl overflow-hidden mb-5 animate-scale-in"
      style={{
        background: 'linear-gradient(135deg, rgba(52,211,153,0.08) 0%, rgba(17,17,39,0.9) 50%, rgba(91,82,240,0.1) 100%)',
        border: '1px solid rgba(52,211,153,0.35)',
        boxShadow: '0 0 40px rgba(52,211,153,0.15), inset 0 1px 0 rgba(255,255,255,0.06)',
        backdropFilter: 'blur(20px)',
      }}>
      {/* Animated gradient glow */}
      <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full opacity-30 pointer-events-none animate-aurora"
        style={{ background: 'radial-gradient(circle, #34d399, transparent 70%)' }} />
      <div className="absolute -bottom-20 -left-20 w-60 h-60 rounded-full opacity-20 pointer-events-none animate-aurora2"
        style={{ background: 'radial-gradient(circle, #5b52f0, transparent 70%)' }} />

      {/* Top ribbon */}
      <div className="relative px-5 pt-4 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-sm"
            style={{
              background: 'linear-gradient(135deg, #34d399, #10b981)',
              boxShadow: '0 0 16px rgba(52,211,153,0.5)',
            }}>
            🏆
          </div>
          <div>
            <p className="font-grotesk font-extrabold text-sm tracking-wide" style={{ color: '#34d399' }}>
              הדיל הכי זול
            </p>
            <p className="text-[10px]" style={{ color: '#8b8ba8' }}>מחיר הכי טוב באינטרנט</p>
          </div>
        </div>

        {savingsPct !== null && savingsPct > 0 && (
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold"
            style={{
              background: 'rgba(52,211,153,0.15)',
              border: '1px solid rgba(52,211,153,0.4)',
              color: '#34d399',
            }}>
            -{savingsPct}%
          </div>
        )}
      </div>

      {/* Body */}
      <div className="relative px-5 pt-3 pb-5 flex gap-4">

        {/* Thumbnail */}
        <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-2xl overflow-hidden flex-shrink-0"
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
          }}>
          {result.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={result.thumbnail}
              alt={result.productTitle}
              className="w-full h-full object-contain"
              onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-5xl opacity-20">{result.platformEmoji}</span>
            </div>
          )}
          {/* Shine */}
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 50%)' }} />
        </div>

        {/* Info */}
        <div className="flex-1 flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-base">{result.platformEmoji}</span>
              <span className="text-xs font-semibold" style={{ color: '#a78bfa' }}>
                {result.platform}
              </span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed line-clamp-2" style={{ color: '#f0f0ff' }}>
              {truncate(result.productTitle, 90)}
            </p>
          </div>

          {/* Price row */}
          <div className="flex items-end justify-between gap-3 mt-2">
            <div>
              <p className="font-grotesk font-black text-3xl sm:text-4xl leading-none tracking-tight"
                style={{ color: '#34d399', textShadow: '0 0 20px rgba(52,211,153,0.4)' }}>
                {result.price || '?'}
              </p>
              {savingsAmount !== null && savingsAmount > 0 && (
                <p className="text-[10px] mt-1" style={{ color: '#8b8ba8' }}>
                  חיסכון של <span className="font-bold" style={{ color: '#34d399' }}>${savingsAmount.toFixed(2)}</span>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* CTA footer */}
      <a
        href={result.url}
        target="_blank"
        rel="noopener noreferrer"
        className="relative flex items-center justify-center gap-2 mx-5 mb-5 py-3.5 rounded-xl font-grotesk font-bold text-sm text-white transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] hover:brightness-110 overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #5b52f0 0%, #8b5cf6 50%, #ec4899 100%)',
          backgroundSize: '200% 100%',
          boxShadow: '0 8px 24px rgba(91,82,240,0.35), inset 0 1px 0 rgba(255,255,255,0.2)',
          animation: 'border-march 4s ease infinite',
        }}
      >
        <span>🚀 קנה עכשיו ב-{result.platform}</span>
        <span className="text-xs opacity-80">↗</span>
      </a>
    </div>
  )
}
