'use client'

import { useState } from 'react'
import { SearchResult } from '@/types'
import PlatformCard from './PlatformCard'

interface Props {
  results: SearchResult[]
  query: string
  productName: string
}

type Filter = 'all' | 'priced' | 'sorted'

export default function ResultsGrid({ results, query, productName }: Props) {
  const [filter, setFilter] = useState<Filter>('sorted')

  const withPrice = results.filter(r => r.priceNumeric !== null)
  const sorted = [...withPrice].sort((a, b) => (a.priceNumeric || 0) - (b.priceNumeric || 0))

  const filtered = (() => {
    if (filter === 'priced') return withPrice
    if (filter === 'sorted') return [...sorted, ...results.filter(r => r.priceNumeric === null)]
    return results
  })()

  const cheapestPrice = sorted[0]?.priceNumeric ?? null
  const maxPrice = sorted[sorted.length - 1]?.priceNumeric ?? null
  const savings = sorted.length >= 2 && maxPrice && cheapestPrice
    ? Math.round(((maxPrice - cheapestPrice) / maxPrice) * 100)
    : null

  const FILTERS: { key: Filter; label: string }[] = [
    { key: 'all', label: 'הכל' },
    { key: 'priced', label: 'יש מחיר' },
    { key: 'sorted', label: 'ממוין ↑' },
  ]

  return (
    <section className="mt-8 animate-fade-in-up">

      {/* Results header */}
      <div className="mb-5">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h2 className="font-grotesk font-bold text-2xl" style={{ color: '#f0f0ff' }}>
              <span style={{ color: '#a78bfa' }}>{results.length}</span> תוצאות נמצאו
            </h2>
            <p className="text-sm mt-0.5" style={{ color: '#8b8ba8' }}>
              עבור: <span style={{ color: '#f0f0ff' }}>{productName || query}</span>
            </p>
          </div>

          {/* Savings badge */}
          {savings !== null && savings > 0 && (
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl animate-scale-in"
              style={{
                background: 'linear-gradient(135deg, rgba(52,211,153,0.15), rgba(16,185,129,0.1))',
                border: '1px solid rgba(52,211,153,0.3)',
              }}>
              <span className="text-lg">💰</span>
              <div>
                <p className="font-grotesk font-bold text-sm" style={{ color: '#34d399' }}>
                  חסוך עד {savings}%
                </p>
                <p className="text-[10px]" style={{ color: '#8b8ba8' }}>בהשוואה למחיר הגבוה</p>
              </div>
            </div>
          )}
        </div>

        {/* Price range strip */}
        {cheapestPrice !== null && maxPrice !== null && maxPrice > cheapestPrice && (
          <div className="mt-4 p-3 rounded-xl flex items-center gap-4"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div>
              <p className="text-[10px] mb-0.5" style={{ color: '#8b8ba8' }}>מחיר נמוך</p>
              <p className="font-grotesk font-bold text-sm" style={{ color: '#34d399' }}>
                ${cheapestPrice.toFixed(2)}
              </p>
            </div>
            <div className="flex-1 relative h-1.5 rounded-full"
              style={{ background: 'rgba(255,255,255,0.06)' }}>
              <div className="absolute inset-0 rounded-full"
                style={{ background: 'linear-gradient(90deg, #34d399, #5b52f0, #ec4899)' }} />
              {/* Cheapest marker */}
              <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-white"
                style={{ left: '0%', background: '#34d399', marginLeft: '-6px' }} />
            </div>
            <div className="text-right">
              <p className="text-[10px] mb-0.5" style={{ color: '#8b8ba8' }}>מחיר גבוה</p>
              <p className="font-grotesk font-bold text-sm" style={{ color: '#f87171' }}>
                ${maxPrice.toFixed(2)}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5">
        {FILTERS.map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className="px-4 py-1.5 rounded-xl text-sm font-medium transition-all duration-200"
            style={filter === f.key
              ? { background: 'rgba(91,82,240,0.3)', color: '#a78bfa', border: '1px solid rgba(91,82,240,0.5)' }
              : { background: 'rgba(255,255,255,0.04)', color: '#8b8ba8', border: '1px solid rgba(255,255,255,0.07)' }
            }>
            {f.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16" style={{ color: '#4a4a6a' }}>
          <p className="text-4xl mb-3">🔍</p>
          <p>אין תוצאות עם הסינון הנוכחי</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((result, i) => {
            const sortedIndex = sorted.findIndex(r => r === result)
            const rank = sortedIndex >= 0 ? sortedIndex + 1 : filtered.length + 1
            return (
              <PlatformCard
                key={`${result.platform}-${i}`}
                result={result}
                isCheapest={result.priceNumeric === cheapestPrice && cheapestPrice !== null}
                index={i}
                rank={rank}
                maxPrice={maxPrice || 0}
              />
            )
          })}
        </div>
      )}
    </section>
  )
}
