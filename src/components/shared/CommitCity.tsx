'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { TRIES, WORLD, advance, editorLine, newGame, press, release, scoreOf, upcomingWord, type Game } from '@/lib/commit-city'

type Phase = 'ready' | 'playing' | 'paused' | 'over'
const CODE_FONT = 'ui-monospace, Consolas, monospace'
const BEST_KEY = 'commit-city-best'
const RESTART_PAUSE = 450 // the jump that ends a round must not start the next one

function readBest() {
  try { return Math.max(0, Number(localStorage.getItem(BEST_KEY)) || 0) } catch { return 0 }
}
function saveBest(score: number) {
  try { localStorage.setItem(BEST_KEY, String(score)) } catch { /* private window: the score lasts until the page closes */ }
}

function draw(canvas: HTMLCanvasElement, game: Game, still: boolean) {
  const context = canvas.getContext('2d')
  if (!context) return
  const scale = canvas.height / WORLD.height
  const css = getComputedStyle(canvas)
  const colour = (name: string) => css.getPropertyValue(name).trim()
  const { ground, player, playerX } = WORLD
  context.setTransform(scale, 0, 0, scale, 0, 0)
  context.clearRect(0, 0, game.width, WORLD.height)

  // The city behind: it moves slowly, and not at all when the visitor asked for less motion.
  // Every finished line of code switches on more of its windows.
  const block = 46
  const shift = still ? 0 : game.distance * 0.15
  for (let index = Math.floor(shift / block); index * block - shift < game.width; index++) {
    const height = 38 + ((index * 37) % 5) * 15
    const x = index * block - shift
    context.fillStyle = colour('--c-soft')
    context.fillRect(x, ground - height, block - 6, height)
    for (let y = ground - height + 9; y < ground - 10; y += 14) for (const column of [8, 19, 30]) {
      const lit = (index * 7 + column * 3 + Math.round(ground - y) * 5) % 11 < game.lines
      context.fillStyle = colour(lit ? '--c-accent' : '--c-line')
      context.fillRect(x + column, y, 4, 5)
    }
  }

  // The road is a Git branch.
  context.fillStyle = colour('--c-ink')
  context.fillRect(0, ground, game.width, 2)
  context.fillStyle = colour('--c-bar')
  for (let x = -(game.distance % 90); x < game.width; x += 90) { context.beginPath(); context.arc(x + 8, ground + 20, 3, 0, 7); context.fill() }
  context.fillRect(0, ground + 19.5, game.width, 1)

  context.textAlign = 'center'
  context.textBaseline = 'middle'
  // The editor: the words picked up so far, as one line of code.
  const { number, text, done } = editorLine(game)
  context.textAlign = 'left'
  context.font = `600 15px ${CODE_FONT}`
  context.fillStyle = colour('--c-bar')
  context.fillText(String(number), 14, 24)
  context.fillStyle = colour(done ? '--c-ok' : '--c-ink')
  const start = 24 + context.measureText(String(number)).width
  context.fillText(done ? `${text}  ✓ passed` : text, start, 24)
  if (!done) { context.fillStyle = colour('--c-accent-solid'); context.fillRect(start + context.measureText(text).width + (text ? 5 : 0), 15, 8, 17) }
  context.textAlign = 'center'

  // Words on the road, labelled in the order they will be typed. A missed word comes again.
  context.font = `600 13px ${CODE_FONT}`
  game.road.filter((word) => !word.taken && word.x > playerX).forEach((word, ahead) => {
    const label = upcomingWord(game, ahead)
    const width = context.measureText(label).width + 16
    context.fillStyle = colour('--c-ok')
    context.fillRect(word.x - width / 2, ground - word.y - 12, width, 24)
    context.fillStyle = colour('--c-paper')
    context.fillText(label, word.x, ground - word.y + 1)
  })
  for (const item of game.conflicts) {
    context.globalAlpha = item.hit ? 0.25 : 1
    context.fillStyle = colour('--c-solid')
    context.fillRect(item.x, ground - item.height, item.width, item.height)
    context.fillStyle = colour('--c-on-solid')
    context.font = `700 11px ${CODE_FONT}`
    context.fillText(item.label, item.x + item.width / 2, ground - item.height / 2)
  }
  context.globalAlpha = 1

  context.save()
  if (game.safe > 0) context.globalAlpha = 0.5 // recovering from a hit
  context.translate(playerX + player / 2, ground - game.y - player / 2)
  if (!still) context.rotate(Math.max(-0.2, Math.min(0.2, -game.velocity / 3200)))
  context.fillStyle = colour('--c-accent-solid')
  context.fillRect(-player / 2, -player / 2, player, player)
  context.fillStyle = colour('--c-on-solid')
  context.font = `700 25px Georgia, 'Times New Roman', serif`
  context.fillText('G', -2, 1)
  context.fillStyle = colour('--c-ink')
  context.beginPath(); context.arc(11, 9, 2.4, 0, 7); context.fill()
  context.restore()
}

export function CommitCity() {
  const [phase, setPhase] = useState<Phase>('ready')
  const [result, setResult] = useState({ score: 0, lines: 0, record: false })
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const scoreText = useRef<HTMLSpanElement>(null)
  const triesText = useRef<HTMLSpanElement>(null)
  const bestText = useRef<HTMLSpanElement>(null)
  const game = useRef<Game>(newGame(600))
  const best = useRef(0)
  const endedAt = useRef(-RESTART_PAUSE)

  const paint = useCallback(() => {
    if (!canvas.current) return
    draw(canvas.current, game.current, window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    if (scoreText.current) scoreText.current.textContent = String(scoreOf(game.current))
    if (triesText.current) triesText.current.textContent = String(game.current.tries)
    if (bestText.current) bestText.current.textContent = String(best.current)
  }, [])

  // Keep the drawing sharp, and the road as long as the box is wide.
  useEffect(() => {
    best.current = readBest()
    const box = stage.current
    const target = canvas.current
    if (!box || !target) return
    const fit = () => {
      if (!box.clientWidth || !box.clientHeight) return
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      target.width = Math.round(box.clientWidth * ratio)
      target.height = Math.round(box.clientHeight * ratio)
      game.current.width = box.clientWidth * WORLD.height / box.clientHeight
      paint()
    }
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    return () => observer.disconnect()
  }, [paint])

  useEffect(() => {
    if (phase !== 'playing') return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      advance(game.current, Math.max(0, now - last) / 1000)
      last = now
      if (game.current.over) {
        const score = scoreOf(game.current)
        const record = score > best.current
        if (record) { best.current = score; saveBest(score) }
        endedAt.current = now
        setResult({ score, lines: game.current.lines, record })
        setPhase('over')
      } else frame = requestAnimationFrame(tick)
      paint()
    }
    frame = requestAnimationFrame(tick)
    const pause = () => { if (document.hidden) setPhase('paused') }
    document.addEventListener('visibilitychange', pause)
    return () => { cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', pause) }
  }, [phase, paint])

  const play = () => {
    if (phase === 'over' && performance.now() - endedAt.current < RESTART_PAUSE) return
    if (phase !== 'paused') game.current = newGame(game.current.width)
    release(game.current)
    stage.current?.focus({ preventScroll: true })
    stage.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' }) // the whole game, not half of it
    setPhase('playing')
  }

  // Keys work only while the game itself has focus, so typing and scrolling elsewhere stay normal.
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.target !== event.currentTarget || event.ctrlKey || event.metaKey || event.altKey) return
    if (['Space', 'ArrowUp', 'Enter'].includes(event.code)) {
      event.preventDefault()
      if (event.repeat) return
      if (phase === 'playing') press(game.current)
      else play()
    } else if (phase === 'playing' && ['Escape', 'KeyP'].includes(event.code)) setPhase('paused')
  }

  const shipped = result.lines ? `You shipped ${result.lines} ${result.lines === 1 ? 'line' : 'lines'} of code.` : 'Good first commit.'
  const label = { ready: 'Start the game', playing: '', paused: 'Continue', over: 'Play again' }[phase]
  return (
    <div className="city">
      <div className="city__bar">
        <span>Score <span ref={scoreText} className="city__number" data-testid="city-score">0</span></span>
        <span>Best <span ref={bestText} className="city__number" data-testid="city-best">0</span></span>
        <span>Tries <span ref={triesText} className="city__number" data-testid="city-tries">{TRIES}</span></span>
        {/* mousedown would move focus to the button, and losing focus also pauses the game */}
        <button type="button" disabled={phase !== 'playing'} onMouseDown={(event) => event.preventDefault()} onClick={() => setPhase('paused')}>Pause</button>
      </div>
      <div
        ref={stage}
        className="city__stage"
        data-phase={phase}
        role="group"
        tabIndex={0}
        aria-label="Commit City game. Pick up words to write code. Press Space to jump and Escape to pause."
        onKeyDown={onKeyDown}
        onKeyUp={(event) => { if (['Space', 'ArrowUp', 'Enter'].includes(event.code)) release(game.current) }}
        onPointerDown={(event) => { if (phase === 'playing' && event.button === 0) press(game.current) }}
        onPointerUp={() => release(game.current)}
        onPointerCancel={() => release(game.current)}
        onPointerLeave={() => release(game.current)}
        onContextMenu={(event) => { if (phase === 'playing') event.preventDefault() }}
        onBlur={(event) => { if (event.target === event.currentTarget && phase === 'playing') setPhase('paused') }}
      >
        <canvas ref={canvas} aria-hidden="true" />
        {phase !== 'playing' && (
          <div className="city__card">
            {phase === 'paused' && <p className="city__title">Paused.</p>}
{phase === 'over' && <><p className="city__title">{shipped}</p><p>{result.score} points{result.record && ', your new best'}.</p></>}
            <button type="button" className="ed-btn-solid" onClick={play}>{label}</button>
          </div>
        )}
      </div>
      <p className="city__help">Run into the green words to write each line of code. Space, up arrow or a tap jumps over a merge conflict.</p>
      <p role="status" className="sr-only">{phase === 'over' && `Round over. ${shipped} You scored ${result.score} points.`}</p>
    </div>
  )
}
