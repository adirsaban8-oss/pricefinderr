'use client'

import { useState, useMemo } from 'react'
import { SearchResult } from '@/types'
import PlatformCard from './PlatformCard'
import BestDealHero from './BestDealHero'

interface Props {
  results: SearchResult[]
  query: string
  productName: string
}

type SortMode = 'price-asc' | 'price-desc' | 'relevance'

export default function ResultsGrid({ results, query, productName }: Props) {
  const [sortMode, setSortMode] = useState<SortMode>('price-asc')
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null)
  const [hideNoPrice, setHideNoPrice] = useState(true)

  // All unique platforms from results with counts
  const platforms = useMemo(() => {
    const map = new Map<string, { name: string; emoji: string; count: number }>()
    for (const r of results) {
      const existing = map.get(r.platform)
      if (existing) existing.count++
      else map.set(r.platform, { name: r.platform, emoji: r.platformEmoji, count: 1 })
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count)
  }, [results])

  // Sorted results (by price ascending — always used for "cheapest" detection)
  const withPriceSorted = useMemo(
    () => results.filter(r => r.priceNumeric !== null).sort((a, b) => (a.priceNumeric || 0) - (b.priceNumeric || 0)),
    [results]
  )

  const cheapest = withPriceSorted[0] || null
  const mostExpensive = withPriceSorted[withPriceSorted.length - 1] || null

  const stats = useMemo(() => {
    const prices = withPriceSorted.map(r => r.priceNumeric!).filter(p => p > 0)
    if (prices.length === 0) return null

    const sum = prices.reduce((a, b) => a + b, 0)
    const avg = sum / prices.length
    const median = prices.length % 2 === 0
      ? (prices[prices.length / 2 - 1] + prices[prices.length / 2]) / 2
      : prices[Math.floor(prices.length / 2)]
    const min = prices[0]
    const max = prices[prices.length - 1]
    const savings = max > min ? Math.round(((max - min) / max) * 100) : 0

    return { avg, median, min, max, savings, count: prices.length }
  }, [withPriceSorted])

  // Filtered + sorted view
  const displayed = useMemo(() => {
    let list = results

    if (selectedPlatform) {
      list = list.filter(r => r.platform === selectedPlatform)
    }
    if (hideNoPrice) {
      list = list.filter(r => r.priceNumeric !== null)
    }

    if (sortMode === 'price-asc') {
      list = [...list].sort((a, b) => {
        if (a.priceNumeric === null) return 1
        if (b.priceNumeric === null) return -1
        return a.priceNumeric - b.priceNumeric
      })
    } else if (sortMode === 'price-desc') {
      list = [...list].sort((a, b) => {
        if (a.priceNumeric === null) return 1
        if (b.priceNumeric === null) return -1
        return b.priceNumeric - a.priceNumeric
      })
    }

    return list
  }, [results, selectedPlatform, hideNoPrice, sortMode])

  return (
    <section className="mt-8 animate-fade-in-up">

      {/* ── Header ── */}
      <div className="mb-5 flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="font-grotesk font-bold text-2xl sm:text-3xl" style={{ color: '#f0f0ff' }}>
            <span className="gradient-text">{results.length}</span> תוצאות נמצאו
          </h2>
          <p className="text-sm mt-1" style={{ color: '#8b8ba8' }}>
            עבור: <span style={{ color: '#f0f0ff' }} className="font-medium">{productName || query}</span>
          </p>
        </div>

        {stats && stats.savings > 0 && (
          <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl animate-scale-in"
            style={{
              background: 'linear-gradient(135deg, rgba(52,211,153,0.18), rgba(16,185,129,0.08))',
              border: '1px solid rgba(52,211,153,0.35)',
              boxShadow: '0 0 24px rgba(52,211,153,0.12)',
            }}>
            <span className="text-2xl">💰</span>
            <div>
              <p className="font-grotesk font-extrabold text-lg leading-none" style={{ color: '#34d399' }}>
                חסוך עד {stats.savings}%
              </p>
              <p className="text-[10px] mt-0.5" style={{ color: '#8b8ba8' }}>
                בהשוואה למחיר הגבוה ביותר
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ── Best Deal Hero ── */}
      {cheapest && (
        <BestDealHero
          result={cheapest}
          mostExpensivePrice={mostExpensive?.priceNumeric || null}
        />
      )}

      {/* ── Stats Row ── */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
          <StatCard label="הזול ביותר" value={`$${stats.min.toFixed(2)}`} color="#34d399" icon="⬇" />
          <StatCard label="הכי יקר" value={`$${stats.max.toFixed(2)}`} color="#f87171" icon="⬆" />
          <StatCard label="ממוצע" value={`$${stats.avg.toFixed(2)}`} color="#a78bfa" icon="∼" />
          <StatCard label="חציון" value={`$${stats.median.toFixed(2)}`} color="#818cf8" icon="≡" />
        </div>
      )}

      {/* ── Platform filter chips ── */}
      {platforms.length > 1 && (
        <div className="mb-4 -mx-4 px-4 overflow-x-auto">
          <div className="flex gap-2 min-w-max">
            <FilterChip
              label="הכל"
              emoji="✨"
              count={results.length}
              active={selectedPlatform === null}
              onClick={() => setSelectedPlatform(null)}
            />
            {platforms.map(p => (
              <FilterChip
                key={p.name}
                label={p.name}
                emoji={p.emoji}
                count={p.count}
                active={selectedPlatform === p.name}
                onClick={() => setSelectedPlatform(selectedPlatform === p.name ? null : p.name)}
              />
            ))}
          </div>
        </div>
      )}

      {/* ── Sort + Toggle row ── */}
      <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
        <div className="flex gap-1.5 p-1 rounded-xl"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          {([
            { key: 'price-asc' as const, label: 'זול → יקר', icon: '↑' },
            { key: 'price-desc' as const, label: 'יקר → זול', icon: '↓' },
            { key: 'relevance' as const, label: 'רלוונטיות', icon: '✦' },
          ]).map(s => (
            <button key={s.key} onClick={() => setSortMode(s.key)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
              style={sortMode === s.key
                ? { background: 'linear-gradient(135deg, #5b52f0, #8b5cf6)', color: 'white' }
                : { color: '#8b8ba8', background: 'transparent' }
              }>
              <span className="mr-1">{s.icon}</span>
              {s.label}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 cursor-pointer select-none text-xs"
          style={{ color: '#8b8ba8' }}>
          <input type="checkbox" checked={hideNoPrice} onChange={e => setHideNoPrice(e.target.checked)}
            className="sr-only" />
          <div className="relative w-9 h-5 rounded-full transition-colors duration-200"
            style={{
              background: hideNoPrice ? 'rgba(91,82,240,0.6)' : 'rgba(255,255,255,0.1)',
            }}>
            <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all duration-200"
              style={{
                left: hideNoPrice ? 'calc(100% - 18px)' : '2px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
              }} />
          </div>
          הסתר ללא מחיר
        </label>
      </div>

      {/* ── Grid ── */}
      {displayed.length === 0 ? (
        <div className="text-center py-16 rounded-2xl"
          style={{ background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.08)' }}>
          <p className="text-5xl mb-3">🔍</p>
          <p className="font-grotesk font-semibold text-base" style={{ color: '#f0f0ff' }}>
            אין תוצאות
          </p>
          <p className="text-sm mt-1" style={{ color: '#8b8ba8' }}>
            נסה לשנות את הסינון
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {displayed.map((result, i) => {
            const sortedIndex = withPriceSorted.findIndex(r => r === result)
            const rank = sortedIndex >= 0 ? sortedIndex + 1 : displayed.length + 1
            return (
              <PlatformCard
                key={`${result.platform}-${i}-${result.url}`}
                result={result}
                isCheapest={cheapest !== null && result.url === cheapest.url}
                index={i}
                rank={rank}
                maxPrice={stats?.max || 0}
              />
            )
          })}
        </div>
      )}
    </section>
  )
}

// ─── Sub-components ───────────────────────────────────────────

function StatCard({ label, value, color, icon }: { label: string; value: string; color: string; icon: string }) {
  return (
    <div className="rounded-xl p-3 relative overflow-hidden"
      style={{
        background: 'rgba(17,17,39,0.8)',
        border: '1px solid rgba(255,255,255,0.06)',
        backdropFilter: 'blur(12px)',
      }}>
      <div className="flex items-center justify-between mb-1">
        <p className="text-[10px] font-medium uppercase tracking-wider" style={{ color: '#8b8ba8' }}>
          {label}
        </p>
        <span className="text-sm opacity-60" style={{ color }}>{icon}</span>
      </div>
      <p className="font-grotesk font-extrabold text-lg sm:text-xl leading-none" style={{ color }}>
        {value}
      </p>
    </div>
  )
}

function FilterChip({
  label, emoji, count, active, onClick,
}: {
  label: string; emoji: string; count: number; active: boolean; onClick: () => void
}) {
  return (
    <button onClick={onClick}
      className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 hover:scale-105"
      style={active
        ? {
            background: 'linear-gradient(135deg, rgba(91,82,240,0.35), rgba(139,92,246,0.25))',
            border: '1px solid rgba(167,139,250,0.6)',
            color: '#f0f0ff',
            boxShadow: '0 0 16px rgba(91,82,240,0.25)',
          }
        : {
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: '#8b8ba8',
          }
      }>
      <span>{emoji}</span>
      {label}
      <span className="px-1.5 rounded-full text-[10px] font-bold tabular-nums"
        style={{
          background: active ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.05)',
          color: active ? '#f0f0ff' : '#4a4a6a',
        }}>
        {count}
      </span>
    </button>
  )
}
