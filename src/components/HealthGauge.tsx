import React from 'react'

export default function HealthGauge({ hf1e18 }: { hf1e18?: bigint }) {
  const value = hf1e18 ? Number(hf1e18) / 1e18 : 0
  const clamped = Math.max(0, Math.min(5, value || 0))
  const pct = clamped / 5 // 0..1

  const size = 150
  const stroke = 14
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const dash = c * pct

  const color = clamped < 1 ? '#ff4d4f' : clamped < 3 ? '#f5c84b' : '#0be370'
  const label = clamped < 1 ? 'At risk' : clamped < 3 ? 'Warning' : 'Healthy'

  return (
    <div className="flex flex-col items-center justify-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id="gaugegrad" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#e4f556" />
            <stop offset="100%" stopColor="#0be370" />
          </linearGradient>
        </defs>
        <g transform={`rotate(-90 ${size/2} ${size/2})`}>
          <circle cx={size/2} cy={size/2} r={r} stroke="#1f232b" strokeWidth={stroke} fill="none" />
          <circle
            cx={size/2}
            cy={size/2}
            r={r}
            stroke={color}
            strokeWidth={stroke}
            fill="none"
            strokeDasharray={`${dash} ${c - dash}`}
            strokeLinecap="round"
          />
        </g>
      </svg>
      <div className="mt-2 text-zenText font-semibold text-xl">{clamped.toFixed(2)}x</div>
      <div className="text-xs text-zenMuted">{label}</div>
    </div>
  )
}