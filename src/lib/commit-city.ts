/** Rules of Commit City, the game on the 404 page. No drawing and no browser here, so tests can play it. */
export const WORLD = { height: 240, ground: 196, player: 34, playerX: 48 }

const GRAVITY = 2000
const HELD_GRAVITY = 1500 // holding the key while rising gives a higher jump
const JUMP = 620
const EARLY = 0.12 // a jump pressed this long before landing still counts
const RUN_UP = 1 // seconds of open road before the first conflict appears
const STEP = 1 / 120
const FORGIVE = 4 // touching a corner is not a crash

/** Every size here can be cleared with one short tap, at every speed. The tests check it. */
const CONFLICTS = [
  { width: 26, height: 30, label: '<<<' },
  { width: 44, height: 30, label: '=====' },
  { width: 30, height: 50, label: '>>>' },
]

export type Conflict = { x: number; width: number; height: number; label: string }
export type Commit = { x: number; y: number; taken: boolean }
export type Game = {
  width: number; time: number; distance: number; commits: number; over: boolean
  y: number; velocity: number; held: boolean; wanted: number
  conflicts: Conflict[]; points: Commit[]; nextGap: number; rest: number
}

export function newGame(width: number): Game {
  return { width, time: 0, distance: 0, commits: 0, over: false, y: 0, velocity: 0, held: false, wanted: 0, conflicts: [], points: [], nextGap: speedOf({ width, time: 0 }) * RUN_UP, rest: 0 }
}

/** Starts slow and levels off after a minute. Narrow screens run slower, so there is always time to react. */
export function speedOf({ width, time }: Pick<Game, 'width' | 'time'>) {
  const start = Math.min(300, Math.max(200, width * 0.45))
  return start * (1 + 0.8 * Math.min(1, time / 60))
}

export const scoreOf = (game: Game) => Math.floor(game.distance / 20) + game.commits * 10

export function press(game: Game) { game.held = true; game.wanted = EARLY }
export function release(game: Game) { game.held = false }

function step(game: Game, random: () => number) {
  const speed = speedOf(game)
  const move = speed * STEP
  game.time += STEP
  game.distance += move

  if (game.wanted > 0) {
    if (game.y === 0) { game.velocity = JUMP; game.wanted = 0 } else game.wanted -= STEP
  }
  if (game.y > 0 || game.velocity > 0) {
    game.velocity -= (game.held && game.velocity > 0 ? HELD_GRAVITY : GRAVITY) * STEP
    game.y += game.velocity * STEP
    if (game.y <= 0) { game.y = 0; game.velocity = 0 }
  }

  for (const item of game.conflicts) item.x -= move
  for (const item of game.points) item.x -= move
  game.conflicts = game.conflicts.filter((item) => item.x + item.width > -20)
  game.points = game.points.filter((item) => item.x > -20 && !item.taken)

  game.nextGap -= move
  if (game.nextGap <= 0) {
    const kind = CONFLICTS[Math.floor(random() * (game.time < 8 ? 2 : CONFLICTS.length))]
    const x = game.width + 20
    game.conflicts.push({ x, ...kind })
    game.nextGap = speed * (1.1 + random() * 0.9)
    // Commits sit over a conflict or in the open road after it.
    if (random() < 0.6) game.points.push(random() < 0.5 ? { x: x + kind.width / 2, y: 92, taken: false } : { x: x + game.nextGap / 2, y: 20, taken: false })
  }

  const left = WORLD.playerX + FORGIVE
  const right = WORLD.playerX + WORLD.player - FORGIVE
  for (const point of game.points) {
    if (point.x > left - 10 && point.x < right + 10 && point.y > game.y - 10 && point.y < game.y + WORLD.player + 10) { point.taken = true; game.commits += 1 }
  }
  if (game.conflicts.some((item) => item.x < right && item.x + item.width > left && game.y < item.height - FORGIVE)) game.over = true
}

/** Moves the game on by real time in small fixed steps, so it plays the same on a 60 Hz and a 144 Hz screen. */
export function advance(game: Game, seconds: number, random: () => number = Math.random) {
  game.rest += Math.min(seconds, 0.1)
  while (game.rest >= STEP && !game.over) { game.rest -= STEP; step(game, random) }
}
