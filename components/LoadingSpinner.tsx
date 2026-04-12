'use client'

import { useEffect, useState } from 'react'

interface Props {
  stage: 'identifying' | 'searching'
  previewUrl?: string | null
}

const SEARCH_STEPS = [
  { emoji: '🔎', label: 'סורק את הרשת' },
  { emoji: '🛍️', label: 'מחפש ב-AliExpress' },
  { emoji: '🎯', label: 'מחפש ב-Temu' },
  { emoji: '🏭', label: 'מחפש ב-Alibaba' },
  { emoji: '📦', label: 'מחפש ב-Amazon' },
  { emoji: '🔨', label: 'מחפש ב-eBay' },
  { emoji: '💰', label: 'משווה מחירים' },
  { emoji: '✨', label: 'מסדר תוצאות' },
]

export default function LoadingSpinner({ stage, previewUrl }: Props) {
  const [stepIndex, setStepIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const [dots, setDots] = useState('')

  useEffect(() => {
    const dotsInterval = setInterval(() => {
      setDots(d => d.length >= 3 ? '' : d + '.')
    }, 400)
    return () => clearInterval(dotsInterval)
  }, [])

  useEffect(() => {
    setProgress(0)
    setStepIndex(0)

    const progInterval = setInterval(() => {
      setProgress(p => {
        const target = stage === 'identifying' ? 95 : 92
        const speed = stage === 'identifying' ? 3 : 1.2
        return Math.min(p + speed, target)
      })
    }, 100)

    if (stage === 'searching') {
      const stepInterval = setInterval(() => {
        setStepIndex(i => Math.min(i + 1, SEARCH_STEPS.length - 1))
      }, 900)
      return () => { clearInterval(progInterval); clearInterval(stepInterval) }
    }

    return () => clearInterval(progInterval)
  }, [stage])

  const currentStep = SEARCH_STEPS[stepIndex]

  return (
    <div className="p-7 sm:p-9 flex flex-col items-center gap-5">

      {/* Identifying stage — image scanner */}
      {stage === 'identifying' && previewUrl && (
        <div className="relative w-40 h-40 sm:w-44 sm:h-44 rounded-2xl overflow-hidden"
          style={{
            border: '1px solid rgba(91,82,240,0.5)',
            boxShadow: '0 0 40px rgba(91,82,240,0.2)',
          }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl} alt="Scanning" className="w-full h-full object-cover" />

          {/* Scan beam */}
          <div className="absolute left-0 right-0 h-0.5 pointer-events-none"
            style={{
              background: 'linear-gradient(90deg, transparent, #a78bfa, #5b52f0, #a78bfa, transparent)',
              animation: 'scan 1.6s ease-in-out infinite',
              boxShadow: '0 0 14px 5px rgba(91,82,240,0.6)',
            }} />

          {/* Grid overlay */}
          <div className="absolute inset-0 pointer-events-none opacity-30"
            style={{
              backgroundImage: 'linear-gradient(rgba(167,139,250,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(167,139,250,0.3) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }} />

          {/* Corner brackets */}
          {[
            'top-1 left-1 border-t-2 border-l-2 rounded-tl',
            'top-1 right-1 border-t-2 border-r-2 rounded-tr',
            'bottom-1 left-1 border-b-2 border-l-2 rounded-bl',
            'bottom-1 right-1 border-b-2 border-r-2 rounded-br',
          ].map((cls, i) => (
            <div key={i} className={`absolute w-5 h-5 ${cls}`}
              style={{ borderColor: '#a78bfa', animation: `fade-in 0.3s ${i * 0.1}s both` }} />
          ))}

          {/* Dark overlay for mood */}
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: 'linear-gradient(to bottom, rgba(91,82,240,0.1), transparent 40%, transparent 60%, rgba(91,82,240,0.1))' }} />
        </div>
      )}

      {/* Searching stage — animated orb + platform badges */}
      {stage === 'searching' && (
        <div className="flex flex-col items-center gap-4">
          {/* Central orb */}
          <div className="relative w-20 h-20 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full animate-pulse-glow"
              style={{ background: 'radial-gradient(circle, rgba(91,82,240,0.4), transparent 70%)' }} />
            <div className="relative w-14 h-14 rounded-full flex items-center justify-center text-3xl"
              style={{
                background: 'linear-gradient(135deg, #5b52f0, #8b5cf6)',
                boxShadow: '0 0 24px rgba(91,82,240,0.5), inset 0 1px 0 rgba(255,255,255,0.3)',
              }}>
              {currentStep.emoji}
            </div>
            {/* Spinning ring */}
            <div className="absolute inset-0 rounded-full border-2 border-transparent"
              style={{
                borderTopColor: '#a78bfa',
                borderRightColor: '#a78bfa',
                animation: 'spin-slow 1.2s linear infinite',
              }} />
          </div>
        </div>
      )}

      {/* Status text */}
      <div className="text-center space-y-1">
        <p className="font-grotesk font-semibold text-lg" style={{ color: '#f0f0ff' }}>
          {stage === 'identifying'
            ? `מזהה מוצר${dots}`
            : `${currentStep.label}${dots}`}
        </p>
        <p className="text-xs" style={{ color: '#8b8ba8' }}>
          {stage === 'identifying'
            ? 'Google Vision AI מנתח את התמונה'
            : 'זה יכול לקחת 5-10 שניות'}
        </p>
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-[320px]">
        <div className="flex justify-between text-[10px] mb-1.5 font-medium tracking-wide uppercase"
          style={{ color: '#4a4a6a' }}>
          <span>{stage === 'identifying' ? 'זיהוי' : 'חיפוש'}</span>
          <span style={{ color: '#a78bfa' }}>{Math.round(progress)}%</span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden relative"
          style={{ background: 'rgba(255,255,255,0.06)' }}>
          <div
            className="h-full rounded-full transition-all duration-200 ease-out relative"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #5b52f0, #8b5cf6, #a78bfa)',
              boxShadow: '0 0 12px rgba(91,82,240,0.7)',
            }}>
            {/* Shimmer on the bar */}
            <div className="absolute inset-0 rounded-full"
              style={{
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)',
                backgroundSize: '200% 100%',
                animation: 'shimmer 1.5s ease-in-out infinite',
              }} />
          </div>
        </div>
      </div>

      {/* Platform badges (searching only) */}
      {stage === 'searching' && (
        <div className="flex gap-2 mt-1">
          {['🛍️', '🎯', '🏭', '📦', '🔨'].map((emoji, i) => {
            const isActive = stepIndex >= i + 1 && stepIndex <= i + 1
            const isDone = stepIndex > i + 1
            return (
              <div key={i}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-base transition-all duration-300"
                style={{
                  background: isDone
                    ? 'rgba(52,211,153,0.12)'
                    : isActive
                      ? 'rgba(91,82,240,0.25)'
                      : 'rgba(255,255,255,0.03)',
                  border: isDone
                    ? '1px solid rgba(52,211,153,0.35)'
                    : isActive
                      ? '1px solid rgba(167,139,250,0.7)'
                      : '1px solid rgba(255,255,255,0.06)',
                  transform: isActive ? 'scale(1.15)' : 'scale(1)',
                  boxShadow: isActive ? '0 0 16px rgba(91,82,240,0.5)' : 'none',
                }}>
                {isDone ? '✓' : emoji}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
