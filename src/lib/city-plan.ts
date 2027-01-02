/**
 * Rules of the lamp game. The player plans moves with arrows and G follows them.
 * Every city is made from a seed, so the server can rebuild it and check the plan.
 */
export const SIZE = 5
export const LEVELS = 12
export const MOVES = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] } as const
export type Move = keyof typeof MOVES
export type Plan = { cards: string; star: Move | '' }
/** Stage 1: follow the plan once. Stage 2: the plan repeats. Stage 3: it repeats and stars have a move of their own. */
export type City = { stage: 1 | 2 | 3; slots: number; start: number; lamps: number[]; stars: number[]; blocks: number[]; solution: Plan }
export type Step = { at: number; card: number; lit: number }
export type Walk = { steps: Step[]; end: 'won' | 'bump' | 'ended' | 'circles' }
/** What a player did in one city. `plan` is null when they asked to see the answer. */
export type Turn = { plan: Plan | null; misses: number }

const ALL = Object.keys(MOVES) as Move[]
const LIMIT = 40
export const STAR = -1

function move(at: number, way: Move) {
  const x = at % SIZE + MOVES[way][0], y = Math.floor(at / SIZE) + MOVES[way][1]
  return x < 0 || y < 0 || x >= SIZE || y >= SIZE ? -1 : y * SIZE + x
}

/** Follows a plan step by step until every lamp is lit or something goes wrong. */
export function walk({ stage, start, lamps, stars, blocks }: Omit<City, 'solution' | 'slots'>, { cards, star }: Plan): Walk {
  const dark = new Set(lamps)
  const steps: Step[] = []
  let at = start
  const go = (way: Move, card: number) => {
    const next = move(at, way)
    if (next < 0 || blocks.includes(next)) { steps.push({ at, card, lit: lamps.length - dark.size }); return false }
    at = next
    dark.delete(at)
    steps.push({ at, card, lit: lamps.length - dark.size })
    return true
  }
  for (let turn = 0; cards && (stage > 1 || turn < cards.length); turn++) {
    if (steps.length >= LIMIT) return { steps, end: 'circles' }
    const card = turn % cards.length
    if (!go(cards[card] as Move, card)) return { steps, end: 'bump' }
    if (!dark.size) return { steps, end: 'won' }
    if (star && stars.includes(at)) {
      if (!go(star, STAR)) return { steps, end: 'bump' }
      if (!dark.size) return { steps, end: 'won' }
    }
  }
  return { steps, end: 'ended' }
}

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

/** True when a plan with fewer cards, or one that ignores the stars, also lights every lamp. */
function tooEasy(city: City) {
  let plans = ['']
  for (let length = 1; length <= city.slots; length++) {
    plans = plans.flatMap((cards) => ALL.map((way) => cards + way))
    const stars: Plan['star'][] = length < city.slots ? city.stage === 3 ? ['', ...ALL] : [''] : city.stage === 3 ? [''] : []
    for (const cards of plans) for (const star of stars) if (walk(city, { cards, star }).end === 'won') return true
  }
  return false
}

const SLOTS = [2, 3, 4, 5, 2, 3, 3, 4, 2, 2, 3, 3]

function makeCity(level: number, random: () => number): City {
  const pick = <T,>(items: readonly T[]) => items[Math.floor(random() * items.length)]
  const stage = (Math.floor(level / 4) + 1) as City['stage']
  const slots = SLOTS[level]
  for (;;) {
    const cards = Array.from({ length: slots }, () => pick(ALL)).join('')
    const start = Math.floor(random() * SIZE * SIZE)
    const star = stage === 3 ? pick(ALL) : ''
    const cells = Array.from({ length: SIZE * SIZE }, (_, index) => index)
    const stars = stage === 3 ? cells.filter((cell) => cell !== start && random() < 0.16) : []
    const open = { stage, slots, start, stars, blocks: [] as number[], solution: { cards, star } as Plan }
    // Walk the plan in an empty city. The lamps and the buildings are placed around that route.
    const path = walk({ ...open, lamps: [-9] }, open.solution).steps.map(({ at }) => at)
    const route = [...new Set(path)].filter((cell) => cell !== start)
    if (stage > 1 && route.length < slots * 2) continue
    const last = route.at(-1)
    if (last === undefined) continue
    const lamps = route.filter((cell) => !stars.includes(cell) && (cell === last || random() < (stage === 1 ? 0.3 : 0.5)))
    if (!lamps.includes(last)) continue
    const walked = new Set([start, ...path])
    const city: City = { ...open, lamps, stars, blocks: cells.filter((cell) => !walked.has(cell) && !stars.includes(cell) && random() < 0.4) }
    const result = walk(city, city.solution)
    if (result.end !== 'won' || (stage > 1 && result.steps.length <= slots) || (stage === 3 && !result.steps.some(({ card }) => card === STAR))) continue
    if (!tooEasy(city)) return city
  }
}

/** Twelve cities that get harder. The same seed always gives the same cities. */
export function makeCities(seed: number): City[] {
  const random = seeded(seed)
  return Array.from({ length: LEVELS }, (_, level) => makeCity(level, random))
}

/** Full points at the first go, a little less after each mistake, none when the answer was shown. */
export const points = (stage: number, { plan, misses }: Turn) => plan ? stage * [10, 6, 4][Math.min(misses, 2)] : 0

/** Plays the cities again and adds up the points. Gives null for anything that is not a real game. */
export function scoreCities(seed: unknown, turns: unknown): { score: number } | null {
  if (!Number.isInteger(seed) || (seed as number) < 0 || (seed as number) > 0xffffffff || !Array.isArray(turns) || turns.length > LEVELS) return null
  const cities = makeCities(seed as number)
  let score = 0
  for (const [index, turn] of turns.entries()) {
    const city = cities[index]
    if (!turn || !Number.isInteger(turn.misses) || turn.misses < 0) return null
    if (turn.plan === null) continue
    const { cards, star } = turn.plan ?? {}
    if (typeof cards !== 'string' || !/^[UDLR]+$/.test(cards) || cards.length > city.slots) return null
    if (star !== '' && (city.stage < 3 || !ALL.includes(star))) return null
    if (walk(city, { cards, star }).end !== 'won') return null
    score += points(city.stage, turn)
  }
  return { score }
}

/** The plan as a small program, shown when the game is over. */
export function asCode({ stage, solution }: City, { cards, star }: Plan = solution): string {
  const names = { U: 'up', D: 'down', L: 'left', R: 'right' }
  const lines = [...cards].map((way) => `go("${names[way as Move]}");${star ? `\nif (onStar()) go("${names[star]}");` : ''}`).join('\n')
  return stage === 1 ? lines : `while (lampsAreDark()) {\n${lines.replace(/^/gm, '  ')}\n}`
}
