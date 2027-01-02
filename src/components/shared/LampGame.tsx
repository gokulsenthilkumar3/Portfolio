'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Star } from 'lucide-react'
import { TopScores, useScores } from '@/components/shared/TopScores'
import { LEVELS, SIZE, STAR, asCode, makeCities, points, walk, type City, type Move, type Plan, type Turn, type Walk } from '@/lib/city-plan'

const ICONS = { U: ArrowUp, D: ArrowDown, L: ArrowLeft, R: ArrowRight }
const NAMES = { U: 'Up', D: 'Down', L: 'Left', R: 'Right' }
const ORDER: Move[] = ['L', 'U', 'D', 'R']
const EMPTY: Plan = { cards: '', star: '' }
const STEP_MS = 300
const PRAISE = ['Lights on!', 'Beautiful route.', 'The whole street is glowing.', 'Well planned.']

const HELP = {
  1: 'Tap the arrows to plan a route, then press Go. Light every lamp.',
  2: 'Your plan now repeats by itself until every lamp is lit.',
  3: 'Stars have a move of their own. Each time G lands on a star, it also makes the star move.',
}

const place = (cell: number) => `row ${Math.floor(cell / SIZE) + 1}, column ${cell % SIZE + 1}`
const list = (cells: number[]) => cells.map(place).join('; ')

function describe({ start, lamps, stars, blocks }: City) {
  return `A city of ${SIZE} rows and ${SIZE} columns. G starts at ${place(start)}. Lamps: ${list(lamps)}.${stars.length ? ` Stars: ${list(stars)}.` : ''}${blocks.length ? ` Buildings: ${list(blocks)}.` : ''}`
}

function CityMap({ city, at, seen, bump }: { city: City; at: number; seen: Set<number>; bump: boolean }) {
  return (
    <svg className="lamps__map" viewBox={`0 0 ${SIZE * 20} ${SIZE * 20}`} role="img" aria-label={describe(city)}>
      {Array.from({ length: SIZE * SIZE }, (_, cell) => {
        const lamp = city.lamps.includes(cell)
        const lit = lamp && seen.has(cell)
        return (
          <g key={cell} transform={`translate(${cell % SIZE * 20} ${Math.floor(cell / SIZE) * 20})`}>
            <rect className="lamps__road" data-lit={lit || undefined} x="0.5" y="0.5" width="19" height="19" />
            {city.blocks.includes(cell) && <>
              <rect className="lamps__building" x="3" y="2.5" width="14" height="17" />
              {[5.5, 9, 12.5].flatMap((x) => [5, 9, 13].map((y) => <rect key={`${x}-${y}`} className="lamps__window" x={x} y={y} width="2" height="2.4" />))}
            </>}
            {city.stars.includes(cell) && <path className="lamps__star" d="M10 3.6 11.9 7.6 16.2 8.1 13 11.1 13.9 15.4 10 13.2 6.1 15.4 7 11.1 3.8 8.1 8.1 7.6Z" />}
            {lamp && <g className="lamps__lamp" data-lit={lit || undefined}><circle cx="10" cy="7.5" r="4" /><path d="M10 11.5V17M7 17h6" /></g>}
          </g>
        )
      })}
      <g className="lamps__g" style={{ transform: `translate(${at % SIZE * 20}px, ${Math.floor(at / SIZE) * 20}px)` }}>
        <g data-bump={bump || undefined}>
          <rect x="4" y="4" width="12" height="12" />
          <text x="9.4" y="13.4">G</text><circle cx="14" cy="13" r="0.9" />
        </g>
      </g>
    </svg>
  )
}

export function LampGame() {
  const [seed, setSeed] = useState<number | null>(null)
  const [turns, setTurns] = useState<Turn[]>([])
  const [level, setLevel] = useState(0)
  const [plan, setPlan] = useState<Plan>(EMPTY)
  const [misses, setMisses] = useState(0)
  const [run, setRun] = useState<Walk | null>(null)
  const [step, setStep] = useState(0)
  const { best, board, save } = useScores('city')
  const heading = useRef<HTMLHeadingElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const game = useRef<HTMLDivElement>(null)

  const cities = useMemo(() => seed === null ? [] : makeCities(seed), [seed])
  const city = cities[level]
  const finished = seed !== null && !city
  const playing = run !== null && step < run.steps.length
  const end = run && !playing ? run.end : null
  const won = end === 'won'
  const score = turns.slice(0, playing ? level : undefined).reduce((sum, turn, index) => sum + points(cities[index].stage, turn), 0)

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => setStep((old) => old + 1), STEP_MS)
    return () => clearTimeout(timer)
  }, [playing, step])
  useEffect(() => { if (seed !== null) heading.current?.focus({ preventScroll: true }) }, [seed, level])
  useEffect(() => { if (won) next.current?.focus({ preventScroll: true }) }, [won])

  const edit = (fresh: Plan) => { if (!playing && !won) { setPlan(fresh); setRun(null); setStep(0) } }
  const open = (number: number) => { setLevel(number); setPlan(EMPTY); setMisses(0); setRun(null); setStep(0) }
  const start = () => { setSeed(crypto.getRandomValues(new Uint32Array(1))[0]); setTurns([]); open(0) }

  const go = (chosen: Plan, shown = false) => {
    if (!city || playing || won || !chosen.cards) return
    const result = walk(city, chosen)
    // On a small phone the buttons can push the map off the screen.
    game.current?.querySelector('svg')?.scrollIntoView({ block: 'nearest' })
    setPlan(chosen); setRun(result); setStep(0)
    if (result.end !== 'won') { setMisses(misses + 1); return }
    const done = [...turns, { plan: shown ? null : chosen, misses }]
    setTurns(done)
    // Saved after every city, so closing the page does not lose the score.
    save(done.reduce((sum, turn, index) => sum + points(cities[index].stage, turn), 0), { seed, turns: done })
  }

  const done = run?.steps.slice(0, step) ?? []
  const now = done.at(-1)
  const dark = city ? city.lamps.length - (now?.lit ?? 0) : 0
  const stoppedAt = run?.steps.at(-1)?.card
  const message = !city ? '' : playing ? 'G is on the way.'
    : won ? turns[level]?.plan ? `${PRAISE[level % PRAISE.length]} ${points(city.stage, turns[level])} points.` : 'That is one way to do it. The next one is yours.'
      : end === 'bump' ? `Bump! ${stoppedAt === STAR ? 'The star move' : `Arrow ${stoppedAt! + 1}`} ran into ${blockedBy(city, run!, plan)}. Change it and try again.`
        : end === 'ended' ? `Almost. ${dark === 1 ? 'One lamp is' : `${dark} lamps are`} still dark.`
          : end === 'circles' ? `G is going in circles and ${dark === 1 ? 'one lamp is' : `${dark} lamps are`} still dark.`
            : HELP[city.stage]

  return (
    <div className="city">
      <div className="city__bar">
        <span>Score <b data-testid="city-score">{score}</b></span>
        <span>Best <b data-testid="city-best">{Math.max(best, score)}</b></span>
        {city && <span>City <b data-testid="city-level">{level + 1}</b> of {LEVELS}</span>}
      </div>

      {seed === null && (
        <div className="city__panel city__start">
          <p>The city has gone dark. Plan a route for G and light every lamp.</p>
          <button type="button" className="ed-btn-solid" onClick={start}>Play</button>
        </div>
      )}

      {city && (
        <div ref={game} className="lamps" data-seed={seed} data-level={level}>
          <CityMap key={`${seed}-${level}`} city={city} at={now?.at ?? city.start} seen={new Set(done.map(({ at }) => at))} bump={end === 'bump'} />
          <div className="lamps__side">
            <h3 ref={heading} tabIndex={-1} className="city__ask">{won ? 'The lamps are on' : 'Light every lamp'}</h3>
            <p className="lamps__message" role="status" data-state={won ? 'right' : end ? 'wrong' : undefined}>{message}</p>

            <div>
              <p className="city__label">{city.stage > 1 ? 'Your plan, again and again' : 'Your plan'}</p>
              <ol className="lamps__plan">{Array.from({ length: city.slots }, (_, slot) => {
                const way = plan.cards[slot] as Move | undefined
                const Icon = way && ICONS[way]
                const active = playing ? now?.card === slot : end === 'bump' && stoppedAt === slot
                return <li key={slot}>{Icon
                  ? <button type="button" aria-label={`Arrow ${slot + 1}: ${NAMES[way]}. Take it out`} aria-disabled={playing || won} data-active={active || undefined} onClick={() => edit({ ...plan, cards: plan.cards.slice(0, slot) + plan.cards.slice(slot + 1) })}><Icon aria-hidden="true" /></button>
                  : <span aria-label={`Arrow ${slot + 1}: empty`} role="img" />}</li>
              })}</ol>
            </div>

            {!won && <div className="lamps__arrows" role="group" aria-label="Add an arrow">{ORDER.map((way) => {
              const Icon = ICONS[way]
              return <button key={way} type="button" aria-label={NAMES[way]} aria-disabled={playing || plan.cards.length >= city.slots} onClick={() => { if (plan.cards.length < city.slots) edit({ ...plan, cards: plan.cards + way }) }}><Icon aria-hidden="true" /></button>
            })}</div>}

            {city.stage === 3 && <div>
              <p className="city__label lamps__rule"><Star aria-hidden="true" /> On a star, also go</p>
              <div className="lamps__arrows" role="group" aria-label="Star move" data-active={(playing && now?.card === STAR) || undefined}>{ORDER.map((way) => {
                const Icon = ICONS[way]
                return <button key={way} type="button" aria-label={`Star: ${NAMES[way]}`} aria-pressed={plan.star === way} aria-disabled={playing || won} onClick={() => edit({ ...plan, star: plan.star === way ? '' : way })}><Icon aria-hidden="true" /></button>
              })}</div>
            </div>}

            <div className="lamps__actions">
              {won
                ? <button ref={next} type="button" className="ed-btn-solid" onClick={() => open(level + 1)}>{level + 1 < LEVELS ? 'Next city' : 'See my score'}</button>
                : <button type="button" className="ed-btn-solid" aria-disabled={playing || !plan.cards} onClick={() => go(plan)}>Go</button>}
              {!won && misses >= 3 && !playing && <button type="button" className="ed-btn-outline" onClick={() => go(city.solution, true)}>Show me</button>}
            </div>
          </div>
        </div>
      )}

      {finished && (
        <div className="city__panel city__end">
          <h3 ref={heading} tabIndex={-1} className="city__title">The whole city is glowing. You scored {score} points.</h3>
          <p className="city__why">Here is a secret: you have been thinking like a programmer. Putting steps in order, repeating them, adding a rule and fixing a mistake is what coding is. This is your last plan, written as code:</p>
          <pre className="lamps__code">{asCode(cities[LEVELS - 1], turns.at(-1)?.plan ?? undefined)}</pre>
          <button type="button" className="ed-btn-solid" onClick={start}>Play a new city</button>
        </div>
      )}

      <TopScores board={board} />
    </div>
  )
}

/** Tells a building from the edge of the city. */
function blockedBy(city: City, { steps }: Walk, { cards, star }: Plan) {
  const { at, card } = steps.at(-1)!
  const way = (card === STAR ? star : cards[card]) as Move
  const edge = { U: at < SIZE, D: at >= SIZE * (SIZE - 1), L: at % SIZE === 0, R: at % SIZE === SIZE - 1 }[way]
  return edge ? 'the edge of the city' : 'a building'
}
