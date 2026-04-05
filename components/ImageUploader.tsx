'use client'

import { useRef, useState, useCallback } from 'react'

interface Props {
  onImageSelect: (base64: string, preview: string) => void
  previewUrl: string | null
  disabled?: boolean
}

export default function ImageUploader({ onImageSelect, previewUrl, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string
      onImageSelect(dataUrl.replace(/^data:image\/[a-z]+;base64,/, ''), dataUrl)
    }
    reader.readAsDataURL(file)
  }, [onImageSelect])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }, [processFile])

  return (
    <div
      className={`
        relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-300
        min-h-[260px] flex items-center justify-center
        ${disabled ? 'opacity-50 pointer-events-none' : ''}
      `}
      style={{
        border: isDragging
          ? '2px solid rgba(167,139,250,0.9)'
          : previewUrl
            ? '2px solid rgba(91,82,240,0.25)'
            : '2px dashed rgba(91,82,240,0.3)',
        background: isDragging
          ? 'rgba(91,82,240,0.08)'
          : 'rgba(255,255,255,0.02)',
        boxShadow: isDragging ? '0 0 30px rgba(91,82,240,0.2) inset' : 'none',
      }}
      onDrop={handleDrop}
      onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
      onDragLeave={() => setIsDragging(false)}
      onClick={() => !disabled && inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) processFile(f) }}
        disabled={disabled}
      />

      {/* Drag glow corners */}
      {isDragging && (
        <>
          <div className="absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2 rounded-tl-lg" style={{ borderColor: '#a78bfa' }} />
          <div className="absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2 rounded-tr-lg" style={{ borderColor: '#a78bfa' }} />
          <div className="absolute bottom-2 left-2 w-5 h-5 border-b-2 border-l-2 rounded-bl-lg" style={{ borderColor: '#a78bfa' }} />
          <div className="absolute bottom-2 right-2 w-5 h-5 border-b-2 border-r-2 rounded-br-lg" style={{ borderColor: '#a78bfa' }} />
        </>
      )}

      {previewUrl ? (
        <div className="relative w-full min-h-[260px] flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Product preview"
            className="max-h-[360px] w-full object-contain"
          />
          {/* Hover overlay */}
          <div className="absolute inset-0 flex items-end justify-center pb-5 opacity-0 hover:opacity-100 transition-opacity"
            style={{ background: 'linear-gradient(to top, rgba(5,5,13,0.85) 0%, transparent 60%)' }}>
            <span className="flex items-center gap-2 text-white text-sm font-medium px-4 py-2 rounded-full"
              style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.15)' }}>
              🔄 החלף תמונה
            </span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-5 py-10 px-6 text-center select-none">
          {/* Icon */}
          <div className={`
            relative w-20 h-20 rounded-2xl flex items-center justify-center text-3xl
            transition-all duration-300
            ${isDragging ? 'scale-110' : 'animate-float'}
          `}
            style={{
              background: isDragging
                ? 'rgba(91,82,240,0.25)'
                : 'linear-gradient(135deg, rgba(91,82,240,0.15), rgba(139,92,246,0.1))',
              border: '1px solid rgba(91,82,240,0.25)',
            }}>
            {isDragging ? '✨' : '📷'}
            {!isDragging && (
              <div className="absolute inset-0 rounded-2xl opacity-50"
                style={{ boxShadow: '0 0 20px rgba(91,82,240,0.3)' }} />
            )}
          </div>

          <div>
            <p className="font-grotesk font-semibold text-base mb-1" style={{ color: '#f0f0ff' }}>
              {isDragging ? 'שחרר כאן!' : 'גרור תמונה לכאן'}
            </p>
            <p className="text-sm" style={{ color: '#8b8ba8' }}>או לחץ לבחירה מהגלריה</p>
            <p className="text-xs mt-1" style={{ color: '#4a4a6a' }}>JPG · PNG · WEBP · HEIC עד 10MB</p>
          </div>

          <button
            type="button"
            className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:scale-105 hover:brightness-110"
            style={{ background: 'linear-gradient(135deg, #5b52f0, #8b5cf6)' }}
          >
            📁 בחר קובץ
          </button>
        </div>
      )}
    </div>
  )
}
