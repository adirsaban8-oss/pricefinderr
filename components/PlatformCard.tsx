'use client'

import { SearchResult } from '@/types'

interface Props {
  result: SearchResult
  isCheapest: boolean
  index: number
  rank: number
  maxPrice: number
}

export default function PlatformCard({ result, isCheapest, index, rank, maxPrice }: Props) {
  const truncate = (text: string, n: number) => text.length > n ? text.slice(0, n) + '…' : text
  const barWidth = result.priceNumeric && maxPrice
    ? Math.max(8, Math.round((result.priceNumeric / maxPrice) * 100))
    : 0

  const rankBadge = rank <= 3
    ? ['🥇', '🥈', '🥉'][rank - 1]
    : `#${rank}`

  return (
    <div
      className="relative flex flex-col rounded-2xl overflow-hidden transition-all duration-300 group cursor-pointer"
      style={{
        background: isCheapest
          ? 'linear-gradient(160deg, rgba(17,17,39,0.9), rgba(6,46,31,0.4))'
          : 'rgba(17,17,39,0.75)',
        border: isCheapest
          ? '1px solid rgba(52,211,153,0.5)'
          : '1px solid rgba(255,255,255,0.06)',
        backdropFilter: 'blur(16px)',
        boxShadow: isCheapest ? '0 0 28px rgba(52,211,153,0.15)' : 'none',
        animation: `fade-in-up 0.5s ease-out ${Math.min(index * 0.05, 0.5)}s both`,
      }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement
        el.style.transform = 'translateY(-4px)'
        el.style.boxShadow = isCheapest
          ? '0 20px 48px rgba(52,211,153,0.22), 0 0 0 1px rgba(52,211,153,0.5)'
          : '0 20px 48px rgba(0,0,0,0.5), 0 0 0 1px rgba(91,82,240,0.4)'
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement
        el.style.transform = 'translateY(0)'
        el.style.boxShadow = isCheapest ? '0 0 28px rgba(52,211,153,0.15)' : 'none'
      }}
      onClick={() => window.open(result.url, '_blank', 'noopener,noreferrer')}
    >
      {/* Top glow line — only for cheapest */}
      {isCheapest && (
        <div className="absolute top-0 left-0 right-0 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, #34d399, #10b981, #34d399, transparent)' }} />
      )}

      {/* Header row */}
      <div className="flex items-center justify-between px-3 pt-3 pb-1.5">
        <div className="flex items-center gap-1.5">
          <span className="text-base">{result.platformEmoji}</span>
          <span className="font-grotesk font-semibold text-xs" style={{ color: '#f0f0ff' }}>
            {result.platform}
          </span>
        </div>
        {/* Rank badge */}
        <span className="text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded-md"
          style={{
            background: rank === 1 ? 'rgba(52,211,153,0.18)' : 'rgba(255,255,255,0.05)',
            color: rank === 1 ? '#34d399' : '#4a4a6a',
          }}>
          {rankBadge}
        </span>
      </div>

      {/* Thumbnail */}
      <div className="mx-3 mt-1 h-28 sm:h-32 rounded-xl overflow-hidden relative"
        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
        {result.thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={result.thumbnail}
            alt={result.productTitle}
            className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-110"
            onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-4xl opacity-15">{result.platformEmoji}</span>
          </div>
        )}

        {/* Status badges overlay */}
        <div className="absolute top-1.5 right-1.5 flex gap-1">
          {isCheapest && result.inStock && (
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md backdrop-blur"
              style={{
                background: 'rgba(52,211,153,0.9)',
                color: '#06281c',
              }}>
              🏆 הכי זול
            </span>
          )}
          {!result.inStock && (
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md backdrop-blur"
              style={{
                background: 'rgba(239,68,68,0.85)',
                color: 'white',
              }}>
              אזל
            </span>
          )}
        </div>
      </div>

      {/* Title */}
      <div className="px-3 pt-2.5 pb-1.5 flex-1">
        <p className="text-[11px] leading-[1.4] line-clamp-2" style={{ color: '#8b8ba8' }}>
          {truncate(result.productTitle, 80)}
        </p>
      </div>

      {/* Price section */}
      <div className="px-3 pb-2.5">
        {result.price ? (
          <>
            <p className="font-grotesk font-extrabold text-xl sm:text-2xl leading-none mb-1.5 tabular-nums"
              style={{
                color: isCheapest ? '#34d399' : '#f0f0ff',
                textShadow: isCheapest ? '0 0 12px rgba(52,211,153,0.4)' : 'none',
              }}>
              {result.price}
            </p>
            {barWidth > 0 && (
              <div className="h-[3px] rounded-full overflow-hidden"
                style={{ background: 'rgba(255,255,255,0.05)' }}>
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${barWidth}%`,
                    background: isCheapest
                      ? 'linear-gradient(90deg, #34d399, #10b981)'
                      : 'linear-gradient(90deg, #5b52f0, #8b5cf6)',
                  }}
                />
              </div>
            )}
          </>
        ) : (
          <p className="text-xs italic" style={{ color: '#4a4a6a' }}>מחיר לא זמין</p>
        )}
      </div>

      {/* CTA */}
      <div className="px-3 pb-3">
        <a
          href={result.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={e => e.stopPropagation()}
          className="flex items-center justify-center gap-1 w-full py-2 rounded-xl text-xs font-semibold transition-all duration-200 hover:brightness-110 active:scale-95"
          style={isCheapest && result.inStock
            ? {
                background: 'linear-gradient(135deg, #5b52f0, #8b5cf6)',
                color: 'white',
                boxShadow: '0 4px 14px rgba(91,82,240,0.3)',
              }
            : {
                background: 'rgba(255,255,255,0.05)',
                color: '#a78bfa',
                border: '1px solid rgba(91,82,240,0.25)',
              }}
        >
          עבור לאתר
          <span className="text-[10px] opacity-80">↗</span>
        </a>
      </div>
    </div>
  )
}
