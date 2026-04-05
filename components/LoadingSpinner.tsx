'use client'

import { useEffect, useState } from 'react'

interface Props {
  stage: 'identifying' | 'searching'
  previewUrl?: string | null
}

const STEPS = [
  { emoji: '🛍️', name: 'AliExpress' },
  { emoji: '🎯', name: 'Temu' },
  { emoji: '🏭', name: 'Alibaba' },
  { emoji: '📦', name: 'Amazon' },
  { emoji: '🔨', name: 'eBay' },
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
      setProgress(p => Math.min(p + (stage === 'identifying' ? 2.5 : 1.8), 93))
    }, 100)

    if (stage === 'searching') {
      const stepInterval = setInterval(() => {
        setStepIndex(i => (i + 1) % STEPS.length)
      }, 1100)
      return () => { clearInterval(progInterval); clearInterval(stepInterval) }
    }

    return () => clearInterval(progInterval)
  }, [stage])

  const currentStep = STEPS[stepIndex]

  return (
    <div className="p-8 flex flex-col items-center gap-6">

      {/* Identifying — image with scan beam */}
      {stage === 'identifying' && previewUrl && (
        <div className="relative w-44 h-44 rounded-2xl overflow-hidden"
          style={{ border: '1px solid rgba(91,82,240,0.4)' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl} alt="Scanning" className="w-full h-full object-cover" />

          {/* Scan beam */}
          <div className="absolute left-0 right-0 h-0.5 pointer-events-none"
            style={{
              background: 'linear-gradient(90deg, transparent, #a78bfa, #5b52f0, #a78bfa, transparent)',
              animation: 'scan 1.6s ease-in-out infinite',
              boxShadow: '0 0 12px 4px rgba(91,82,240,0.5)',
            }} />

          {/* Dark gradient overlay */}
          <div className="absolute inset-0"
            style={{ background: 'linear-gradient(to bottom, rgba(91,82,240,0.15), transparent, rgba(91,82,240,0.15))' }} />

          {/* Corner brackets */}
          {[
            'top-0 left-0 border-t-2 border-l-2 rounded-tl-lg',
            'top-0 right-0 border-t-2 border-r-2 rounded-tr-lg',
            'bottom-0 left-0 border-b-2 border-l-2 rounded-bl-lg',
            'bottom-0 right-0 border-b-2 border-r-2 rounded-br-lg',
          ].map((cls, i) => (
            <div key={i} className={`absolute w-5 h-5 ${cls}`}
              style={{ borderColor: '#a78bfa', animation: `fade-in 0.3s ${i * 0.1}s both` }} />
          ))}
        </div>
      )}

      {/* Searching — platform icons row */}
      {stage === 'searching' && (
        <div className="flex items-center gap-3">
          {STEPS.map((s, i) => {
            const isActive = i === stepIndex
            const isPast = i < stepIndex
            return (
              <div key={s.name}
                className="w-12 h-12 rounded-xl flex items-center justify-center text-xl transition-all duration-400 relative"
                style={{
                  background: isActive
                    ? 'linear-gradient(135deg, rgba(91,82,240,0.4), rgba(139,92,246,0.4))'
                    : isPast
                      ? 'rgba(52,211,153,0.1)'
                      : 'rgba(17,17,39,0.8)',
                  border: isActive
                    ? '1px solid rgba(167,139,250,0.7)'
                    : isPast
                      ? '1px solid rgba(52,211,153,0.3)'
                      : '1px solid rgba(255,255,255,0.06)',
                  boxShadow: isActive ? '0 0 20px rgba(91,82,240,0.5)' : 'none',
                  transform: isActive ? 'scale(1.15)' : 'scale(1)',
                }}>
                {isPast ? '✓' : s.emoji}
                {isActive && (
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#a78bfa]" />
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Status text */}
      <div className="text-center space-y-1">
        <p className="font-grotesk font-semibold text-lg" style={{ color: '#f0f0ff' }}>
          {stage === 'identifying'
            ? `מזהה מוצר${dots}`
            : `מחפש ב-${currentStep.name}${dots}`}
        </p>
        <p className="text-sm" style={{ color: '#8b8ba8' }}>
          {stage === 'identifying'
            ? 'Google Vision AI מנתח את התמונה'
            : 'מחשב ומשווה מחירים בזמן אמת'}
        </p>
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-[280px]">
        <div className="flex justify-between text-xs mb-1.5" style={{ color: '#4a4a6a' }}>
          <span>{stage === 'identifying' ? 'זיהוי' : 'חיפוש'}</span>
          <span style={{ color: '#a78bfa' }}>{Math.round(progress)}%</span>
        </div>
        <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
          <div
            className="h-full rounded-full transition-all duration-200 ease-out"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #5b52f0, #8b5cf6, #a78bfa)',
              boxShadow: '0 0 8px rgba(91,82,240,0.6)',
            }}
          />
        </div>
      </div>
    </div>
  )
}
