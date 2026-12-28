'use client'

import { useState, type PointerEvent } from 'react'
import { EUR_USD_2025 as DATA } from '@/config/forex-chart'

const LIMIT = 3
const WIDTH = DATA.length
const y = (value: number) => 50 - (value / LIMIT) * 50
const months = DATA.flatMap(([day], index) => (index === 0 || day.slice(5, 7) !== DATA[index - 1][0].slice(5, 7) ? [{ index, month: Number(day.slice(5, 7)) }] : []))
const bars = DATA.map(([, actual], index) => `M${index + 0.5} 50V${y(actual)}`).join('')
const forecast = DATA.map(([, , guess], index) => `${index ? 'L' : 'M'}${index + 0.5} ${y(guess)}`).join('')
const signed = (value: number) => `${value > 0 ? '+' : ''}${value.toFixed(2)}%`
const monthName = (month: number) => new Date(Date.UTC(2025, month - 1, 1)).toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' })

/** Real next-day moves against the model's guesses. The small version is a picture for the project list. */
export function ForexChart({ small }: { small?: boolean }) {
  const [active, setActive] = useState<number | null>(null)
  const point = active === null ? null : DATA[active]

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    setActive(Math.min(WIDTH - 1, Math.max(0, Math.floor(((event.clientX - box.left) / box.width) * WIDTH))))
  }

  const plot = (
    <svg viewBox={`0 0 ${WIDTH} 100`} preserveAspectRatio="none" aria-hidden="true">
      {!small && [2, -2].map((value) => <path key={value} className="fx__grid" d={`M0 ${y(value)}H${WIDTH}`} />)}
      <path className="fx__actual" d={bars} />
      <path className="fx__guess" d={forecast} />
      {active !== null && <path className="fx__cursor" d={`M${active + 0.5} 0V100`} />}
    </svg>
  )

  if (small) return <span className="shot"><span className="shot__window fx fx--small">{plot}</span></span>

  return (
    <figure className="fx">
      <div className="fx__head">
        <p><span className="fx__key" /> What EUR/USD did{point && <strong> {signed(point[1])}</strong>}</p>
        <p><span className="fx__key fx__key--guess" /> What the TFT model guessed{point && <strong> {signed(point[2])}</strong>}</p>
        {point && <p className="fx__day">{new Date(point[0]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })}</p>}
      </div>
      <div className="fx__frame">
        <div className="fx__scale" aria-hidden="true">{[2, 0, -2].map((value) => <span key={value} style={{ top: `${y(value)}%` }}>{value > 0 ? '+' : ''}{value}%</span>)}</div>
        <div className="fx__plot" role="img" aria-label="Bars show the real next-day move of EUR/USD through 2025, up to 2.8 percent. The model's guess is an almost flat line at zero." onPointerMove={move} onPointerDown={move} onPointerLeave={() => setActive(null)}>{plot}</div>
        <div className="fx__months" aria-hidden="true">{months.map(({ index, month }) => <span key={month} style={{ left: `${(index / WIDTH) * 100}%` }}>{monthName(month)}</span>)}</div>
      </div>
      <figcaption>Next-day moves of EUR/USD in 2025. The real move averaged 0.36%. The model&apos;s guess averaged 0.02%, almost the same as saying &quot;no change&quot;.</figcaption>
    </figure>
  )
}
