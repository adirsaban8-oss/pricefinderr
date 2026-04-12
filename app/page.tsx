'use client'

import { useState } from 'react'
import ImageUploader from '@/components/ImageUploader'
import ProductDescription from '@/components/ProductDescription'
import SearchButton from '@/components/SearchButton'
import LoadingSpinner from '@/components/LoadingSpinner'
import ResultsGrid from '@/components/ResultsGrid'
import { IdentifyResponse, SearchResponse } from '@/types'

type AppState = 'idle' | 'identifying' | 'searching' | 'done' | 'error'

export default function Home() {
  const [imageBase64, setImageBase64] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [description, setDescription] = useState('')
  const [appState, setAppState] = useState<AppState>('idle')
  const [identified, setIdentified] = useState<IdentifyResponse | null>(null)
  const [searchResults, setSearchResults] = useState<SearchResponse | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const canSearch = imageBase64 !== null || description.trim().length > 0
  const isLoading = appState === 'identifying' || appState === 'searching'

  const handleImageSelect = (base64: string, preview: string) => {
    setImageBase64(base64)
    setPreviewUrl(preview)
    setSearchResults(null)
    setIdentified(null)
    setErrorMsg(null)
    setAppState('idle')
  }

  const handleSearch = async () => {
    if (!canSearch) return
    setErrorMsg(null)
    setSearchResults(null)
    setIdentified(null)

    try {
      let searchQuery = description.trim()

      if (imageBase64) {
        setAppState('identifying')
        const formData = new FormData()
        formData.append('base64', imageBase64)
        if (description.trim()) formData.append('description', description.trim())
        const res = await fetch('/api/identify', { method: 'POST', body: formData })
        if (!res.ok) throw new Error((await res.json()).error || 'זיהוי מוצר נכשל')
        const data: IdentifyResponse = await res.json()
        setIdentified(data)
        searchQuery = data.searchQuery
      }

      if (!searchQuery && !description.trim()) {
        throw new Error('לא הצלחתי לזהות את המוצר, נסה להוסיף תיאור')
      }

      setAppState('searching')
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery || description, description: description.trim() || undefined }),
      })
      if (!res.ok) throw new Error((await res.json()).error || 'חיפוש מחירים נכשל')
      const data: SearchResponse = await res.json()
      setSearchResults(data)
      setAppState('done')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'שגיאה לא ידועה')
      setAppState('error')
    }
  }

  return (
    <div className="relative min-h-screen bg-[#05050d] overflow-hidden">

      {/* ── Aurora background blobs ── */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="animate-aurora absolute -top-40 -right-40 w-[700px] h-[700px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle at 40% 40%, #5b52f0, #8b5cf6, transparent 70%)' }}
        />
        <div
          className="animate-aurora2 absolute -bottom-60 -left-40 w-[600px] h-[600px] rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle at 60% 60%, #ec4899, #8b5cf6, transparent 70%)' }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[400px] rounded-full opacity-5"
          style={{ background: 'radial-gradient(ellipse, #5b52f0, transparent 70%)' }}
        />
      </div>

      {/* ── Dot grid ── */}
      <div className="pointer-events-none fixed inset-0 dot-grid opacity-40" />

      {/* ── Header ── */}
      <header className="relative z-40 border-b border-white/5 glass-strong sticky top-0"
        style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="max-w-5xl mx-auto px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="relative w-9 h-9 rounded-xl flex items-center justify-center text-lg font-bold"
              style={{ background: 'linear-gradient(135deg, #5b52f0, #8b5cf6)' }}
            >
              🔍
              <div className="absolute inset-0 rounded-xl opacity-50"
                style={{ boxShadow: '0 0 16px rgba(91,82,240,0.6)' }} />
            </div>
            <span className="font-grotesk font-bold text-lg gradient-text tracking-tight">PriceFinder</span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#8b8ba8]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#34d399] animate-pulse inline-block" />
            צלם · חפש · חסוך
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-2xl mx-auto pb-20"
        style={{ paddingLeft: 'max(16px, env(safe-area-inset-left))', paddingRight: 'max(16px, env(safe-area-inset-right))' }}>

        {/* ── Hero ── */}
        <section className="text-center pt-14 pb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full mb-6 text-xs font-medium"
            style={{
              background: 'rgba(91,82,240,0.12)',
              border: '1px solid rgba(91,82,240,0.3)',
              color: '#a78bfa',
            }}>
            <span>✨</span>
            <span>מופעל על ידי Google Vision AI</span>
          </div>

          <h1 className="font-grotesk font-extrabold text-5xl sm:text-6xl leading-[1.1] tracking-tight mb-4"
            style={{ color: '#f0f0ff' }}>
            מצא את המחיר{' '}
            <span className="gradient-text">הכי זול</span>
            <br />
            בכל האינטרנט
          </h1>
          <p className="text-[#8b8ba8] text-lg leading-relaxed max-w-md mx-auto">
            צלם כל מוצר ונמצא לך אותו בזול יותר{' '}
            <span className="text-[#a78bfa]">ב-5 פלטפורמות</span>{' '}
            בו זמנית
          </p>

          {/* Platform pills */}
          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {[
              { e: '🛍️', n: 'AliExpress' },
              { e: '🎯', n: 'Temu' },
              { e: '🏭', n: 'Alibaba' },
              { e: '📦', n: 'Amazon' },
              { e: '🔨', n: 'eBay' },
            ].map(p => (
              <span key={p.n}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
                style={{
                  background: 'rgba(17,17,39,0.8)',
                  border: '1px solid rgba(255,255,255,0.07)',
                  color: '#8b8ba8',
                }}>
                {p.e} {p.n}
              </span>
            ))}
          </div>
        </section>

        {/* ── Upload panel ── */}
        <section
          className="relative rounded-3xl p-1"
          style={{
            background: 'linear-gradient(135deg, rgba(91,82,240,0.35) 0%, rgba(139,92,246,0.2) 50%, rgba(236,72,153,0.15) 100%)',
          }}
        >
          <div className="rounded-[22px] p-5 flex flex-col gap-4"
            style={{ background: 'rgba(11,11,24,0.95)', backdropFilter: 'blur(24px)' }}>
            <ImageUploader
              onImageSelect={handleImageSelect}
              previewUrl={previewUrl}
              disabled={isLoading}
            />
            <ProductDescription value={description} onChange={setDescription} disabled={isLoading} />
            <SearchButton onClick={handleSearch} loading={isLoading} disabled={!canSearch || isLoading} />
          </div>
        </section>

        {/* ── Loading ── */}
        {isLoading && (
          <section className="mt-6 rounded-2xl overflow-hidden animate-scale-in"
            style={{
              background: 'rgba(17,17,39,0.8)',
              border: '1px solid rgba(91,82,240,0.2)',
              backdropFilter: 'blur(20px)',
            }}>
            <LoadingSpinner
              stage={appState === 'identifying' ? 'identifying' : 'searching'}
              previewUrl={previewUrl}
            />
          </section>
        )}

        {/* ── Error ── */}
        {appState === 'error' && errorMsg && (
          <div className="mt-5 rounded-2xl p-4 flex items-start gap-3 animate-fade-in-up"
            style={{
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.25)',
            }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-base"
              style={{ background: 'rgba(239,68,68,0.15)' }}>⚠️</div>
            <div>
              <p className="text-red-400 font-semibold text-sm mb-0.5">שגיאה</p>
              <p className="text-red-300/70 text-sm">{errorMsg}</p>
            </div>
          </div>
        )}

        {/* ── Identified banner ── */}
        {identified && appState !== 'identifying' && (
          <div className="mt-5 rounded-2xl p-4 flex items-center gap-3 animate-fade-in-up"
            style={{
              background: 'linear-gradient(135deg, rgba(91,82,240,0.12), rgba(139,92,246,0.08))',
              border: '1px solid rgba(91,82,240,0.3)',
            }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-base"
              style={{ background: 'linear-gradient(135deg, rgba(91,82,240,0.3), rgba(139,92,246,0.3))' }}>
              🎯
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[#8b8ba8] text-xs mb-0.5">זיהיתי את המוצר</p>
              <p className="text-[#f0f0ff] font-grotesk font-semibold truncate">{identified.productName}</p>
            </div>
            {identified.confidence > 0 && (
              <div className="flex-shrink-0 text-right">
                <p className="text-[#34d399] font-grotesk font-bold text-sm">
                  {Math.round(identified.confidence * 100)}%
                </p>
                <p className="text-[#8b8ba8] text-[10px]">ביטחון</p>
              </div>
            )}
          </div>
        )}

        {/* ── Results ── */}
        {appState === 'done' && searchResults && searchResults.totalFound > 0 && (
          <ResultsGrid
            results={searchResults.results}
            query={searchResults.query}
            productName={identified?.productName || ''}
          />
        )}

        {/* ── No results ── */}
        {appState === 'done' && searchResults && searchResults.totalFound === 0 && (
          <div className="mt-10 text-center py-16 animate-fade-in-up">
            <div className="text-6xl mb-4 animate-float inline-block">🔍</div>
            <p className="font-grotesk font-bold text-xl text-[#f0f0ff] mb-2">לא נמצאו תוצאות</p>
            <p className="text-[#8b8ba8] text-sm">נסה תמונה ברורה יותר או הוסף תיאור מפורט</p>
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="relative z-10 border-t py-6 text-center text-xs"
        style={{
          borderColor: 'rgba(255,255,255,0.05)',
          color: '#4a4a6a',
          paddingBottom: 'max(24px, env(safe-area-inset-bottom))',
        }}>
        PriceFinder — Google Vision & Custom Search API
      </footer>
    </div>
  )
}
