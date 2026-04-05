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
    ? Math.max(12, Math.round((result.priceNumeric / maxPrice) * 100))
    : 0

  return (
    <div
      className="relative flex flex-col rounded-2xl overflow-hidden transition-all duration-300 group"
      style={{
        background: isCheapest
          ? 'linear-gradient(145deg, rgba(17,17,39,0.95), rgba(5,40,28,0.5))'
          : 'rgba(17,17,39,0.8)',
        border: isCheapest
          ? '1px solid rgba(52,211,153,0.4)'
          : '1px solid rgba(255,255,255,0.06)',
        backdropFilter: 'blur(16px)',
        boxShadow: isCheapest ? '0 0 24px rgba(52,211,153,0.12)' : 'none',
        animation: `fade-in-up 0.5s ease-out ${index * 0.07}s both`,
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)'
        ;(e.currentTarget as HTMLElement).style.boxShadow = isCheapest
          ? '0 16px 40px rgba(52,211,153,0.18), 0 0 0 1px rgba(52,211,153,0.4)'
          : '0 16px 40px rgba(0,0,0,0.4), 0 0 0 1px rgba(91,82,240,0.3)'
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
        ;(e.currentTarget as HTMLElement).style.boxShadow = isCheapest ? '0 0 24px rgba(52,211,153,0.12)' : 'none'
      }}
    >
      {/* Cheapest glow top bar */}
      {isCheapest && (
        <div className="absolute top-0 left-0 right-0 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, #34d399, #10b981, transparent)' }} />
      )}

      {/* Rank number */}
      <div className="absolute top-3 left-3 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
        style={{
          background: rank === 1 ? 'rgba(52,211,153,0.2)' : 'rgba(255,255,255,0.05)',
          color: rank === 1 ? '#34d399' : '#4a4a6a',
          border: rank === 1 ? '1px solid rgba(52,211,153,0.3)' : '1px solid rgba(255,255,255,0.06)',
        }}>
        {rank}
      </div>

      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-3 pb-2 pr-4 pl-10">
        <div className="flex items-center gap-2">
          <span className="text-xl">{result.platformEmoji}</span>
          <span className="font-grotesk font-semibold text-sm" style={{ color: '#f0f0ff' }}>
            {result.platform}
          </span>
        </div>
        {isCheapest && result.inStock && (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
            style={{
              background: 'rgba(52,211,153,0.15)',
              color: '#34d399',
              border: '1px solid rgba(52,211,153,0.3)',
            }}>
            🏆 הכי זול
          </span>
        )}
        {!result.inStock && (
          <span className="text-[10px] px-2 py-0.5 rounded-full"
            style={{
              background: 'rgba(239,68,68,0.1)',
              color: '#f87171',
              border: '1px solid rgba(239,68,68,0.2)',
            }}>
            אזל
          </span>
        )}
      </div>

      {/* Thumbnail */}
      <div className="mx-3 h-28 sm:h-32 rounded-xl overflow-hidden"
        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
        {result.thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={result.thumbnail}
            alt={result.productTitle}
            className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
            onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-4xl opacity-15">{result.platformEmoji}</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="px-4 pt-3 pb-2 flex-1">
        <p className="text-xs leading-relaxed line-clamp-2" style={{ color: '#8b8ba8' }}>
          {truncate(result.productTitle, 90)}
        </p>
      </div>

      {/* Price + bar */}
      <div className="px-4 pb-3">
        {result.price ? (
          <>
            <p className={`font-grotesk font-extrabold text-2xl leading-none mb-2 ${isCheapest ? '' : ''}`}
              style={{ color: isCheapest ? '#34d399' : '#f0f0ff' }}>
              {result.price}
            </p>
            {/* Relative price bar */}
            {barWidth > 0 && (
              <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${barWidth}%`,
                    background: isCheapest
                      ? 'linear-gradient(90deg, #34d399, #10b981)'
                      : 'linear-gradient(90deg, #5b52f0, #8b5cf6)',
                    animationDelay: `${index * 0.1}s`,
                  }}
                />
              </div>
            )}
          </>
        ) : (
          <p className="text-sm italic" style={{ color: '#4a4a6a' }}>מחיר לא זמין</p>
        )}
      </div>

      {/* CTA */}
      <div className="px-3 pb-3">
        <a
          href={result.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 hover:brightness-110 hover:scale-[1.02] active:scale-[0.98]"
          style={isCheapest && result.inStock
            ? { background: 'linear-gradient(135deg, #5b52f0, #8b5cf6)', color: 'white' }
            : {
                background: 'rgba(255,255,255,0.05)',
                color: '#8b8ba8',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
        >
          עבור לאתר
          <span className="text-xs opacity-70">↗</span>
        </a>
      </div>
    </div>
  )
}
