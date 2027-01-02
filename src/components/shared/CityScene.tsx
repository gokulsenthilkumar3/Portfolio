'use client'

import { useEffect, useRef } from 'react'

const HEIGHT = 132
const GROUND = 104
const TILE = 30
const GAP = 168 // distance between two merge conflicts
const LABELS = ['<<<', '===', '>>>']

/** The city above the questions. A right answer carries the tile over a merge conflict and lights more windows. */
export function CityScene({ solved, misses }: { solved: number; misses: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const last = useRef({ solved: 0, misses: 0 })

  useEffect(() => {
    const target = canvas.current
    const context = target?.getContext('2d')
    if (!target || !context) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const from = solved > last.current.solved ? last.current.solved : solved
    const bump = misses > last.current.misses
    last.current = { solved, misses }
    const css = getComputedStyle(target)
    const colour = (name: string) => css.getPropertyValue(name).trim()

    const draw = (jump: number, shake: number) => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      const width = target.clientWidth
      if (target.width !== Math.round(width * ratio)) { target.width = Math.round(width * ratio); target.height = Math.round(HEIGHT * ratio) }
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, width, HEIGHT)
      const travelled = (from + (solved - from) * jump) * GAP

      const block = 46
      const shift = travelled * 0.25
      for (let index = Math.floor(shift / block); index * block - shift < width; index++) {
        const height = 30 + ((index * 37) % 5) * 13
        const x = index * block - shift
        context.fillStyle = colour('--c-soft')
        context.fillRect(x, GROUND - height, block - 6, height)
        for (let y = 9; y < height - 8; y += 13) for (const column of [8, 19, 30]) {
          context.fillStyle = colour((index * 7 + column * 3 + y * 5) % 16 < solved ? '--c-accent' : '--c-line')
          context.fillRect(x + column, GROUND - height + y, 4, 5)
        }
      }
      context.fillStyle = colour('--c-ink')
      context.fillRect(0, GROUND, width, 2)

      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.font = '700 11px ui-monospace, Consolas, monospace'
      for (let index = Math.max(0, from - 1); index * GAP - travelled < width; index++) {
        const x = 132 + index * GAP - travelled
        context.fillStyle = colour(shake && index === solved ? '--c-accent-solid' : '--c-solid')
        context.fillRect(x, GROUND - 28, 32, 28)
        context.fillStyle = colour('--c-on-solid')
        context.fillText(LABELS[index % 3], x + 16, GROUND - 14)
      }

      const moving = solved > from && jump < 1
      context.save()
      context.translate(40 + TILE / 2 + Math.sin(shake * 20) * 5 * shake, GROUND - TILE / 2 - (moving ? Math.sin(Math.PI * jump) * 54 : 0))
      context.fillStyle = colour('--c-accent-solid')
      context.fillRect(-TILE / 2, -TILE / 2, TILE, TILE)
      context.fillStyle = colour('--c-on-solid')
      context.font = "700 22px Georgia, 'Times New Roman', serif"
      context.fillText('G', -2, 1)
      context.fillStyle = colour('--c-ink')
      context.beginPath(); context.arc(10, 8, 2.2, 0, 7); context.fill()
      context.restore()
    }

    let frame = 0
    const started = performance.now()
    const length = solved > from ? 800 : bump ? 450 : 0
    const tick = (now: number) => {
      const part = still || !length ? 1 : Math.min(1, Math.max(0, now - started) / length)
      draw(solved > from ? part : 1, bump && part < 1 ? 1 - part : 0)
      if (part < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    const observer = new ResizeObserver(() => draw(1, 0))
    observer.observe(target)
    return () => { cancelAnimationFrame(frame); observer.disconnect() }
  }, [solved, misses])

  return <canvas ref={canvas} className="city__scene" aria-hidden="true" />
}
