/** Rules of Commit City, the game on the 404 page. No drawing and no browser here, so tests can play it. */
export const WORLD = { height: 240, ground: 196, player: 34, playerX: 48 }
export const TRIES = 3

const GRAVITY = 2000
const HELD_GRAVITY = 1500 // holding the key while rising gives a higher jump
const JUMP = 620
const EARLY = 0.12 // a jump pressed this long before landing still counts
const STEP = 1 / 120
const FORGIVE = 4 // touching a corner is not a crash
const SAFE = 1.6 // seconds without harm after a hit
const CHEER = 1.5 // seconds a finished line stays on show

/** The player writes these lines word by word, in this order, then starts again. */
const LINES = [
  ['const bug', '=', 'find()'],
  ['if (bug)', 'fix(bug)'],
  ['await', 'test.run()'],
  ['expect(bugs)', '.toBe(0)'],
  ['git commit', '-m', '"Fixed"'],
  ['git push', 'origin', 'main'],
]

/** Every size here can be cleared with one short tap, at every speed. The tests check it. */
const CONFLICTS = [
  { width: 26, height: 30, label: '<<<' },
  { width: 44, height: 30, label: '=====' },
  { width: 30, height: 42, label: '>>>' },
]

export type Conflict = { x: number; width: number; height: number; label: string; hit: boolean }
export type Word = { x: number; y: number; taken: boolean }
export type Game = {
  width: number; time: number; distance: number; over: boolean
  words: number; lines: number; typed: number; cheer: number; tries: number; safe: number
  y: number; velocity: number; held: boolean; wanted: number
  conflicts: Conflict[]; road: Word[]; nextGap: number; wordsUntilConflict: number; rest: number
}

export function newGame(width: number): Game {
  return {
    width, time: 0, distance: 0, over: false,
    words: 0, lines: 0, typed: 0, cheer: 0, tries: TRIES, safe: 0,
    y: 0, velocity: 0, held: false, wanted: 0,
    conflicts: [], road: [], nextGap: 0, wordsUntilConflict: 2, rest: 0,
  }
}

const lineOf = (lines: number) => LINES[lines % LINES.length]
const join = (words: string[]) => words.join(' ').replaceAll(' .', '.')

/** The line being written, or for a moment the one just finished. */
export function editorLine({ lines, typed, cheer }: Pick<Game, 'lines' | 'typed' | 'cheer'>) {
  if (cheer > 0) return { number: lines, text: join(lineOf(lines - 1)), done: true }
  return { number: lines + 1, text: join(lineOf(lines).slice(0, typed)), done: false }
}

/** The word a pickup on the road will type, counting on from the next one needed. */
export function upcomingWord({ lines, typed }: Pick<Game, 'lines' | 'typed'>, ahead: number): string {
  for (let index = typed + ahead; ; lines++) {
    const line = lineOf(lines)
    if (index < line.length) return line[index]
    index -= line.length
  }
}

/** Starts calm and ends only a little faster. Narrow screens run slower, so there is always time to react. */
export function speedOf({ width, time }: Pick<Game, 'width' | 'time'>) {
  const start = Math.min(280, Math.max(190, width * 0.4))
  return start * (1 + 0.4 * Math.min(1, time / 90))
}

export const scoreOf = (game: Game) => game.words * 10 + game.lines * 50

export function press(game: Game) { game.held = true; game.wanted = EARLY }
export function release(game: Game) { game.held = false }

function step(game: Game, random: () => number) {
  const speed = speedOf(game)
  const move = speed * STEP
  game.time += STEP
  game.distance += move
  game.safe = Math.max(0, game.safe - STEP)
  game.cheer = Math.max(0, game.cheer - STEP)

  if (game.wanted > 0) {
    if (game.y === 0) { game.velocity = JUMP; game.wanted = 0 } else game.wanted -= STEP
  }
  if (game.y > 0 || game.velocity > 0) {
    game.velocity -= (game.held && game.velocity > 0 ? HELD_GRAVITY : GRAVITY) * STEP
    game.y += game.velocity * STEP
    if (game.y <= 0) { game.y = 0; game.velocity = 0 }
  }

  for (const item of game.conflicts) item.x -= move
  for (const item of game.road) item.x -= move
  game.conflicts = game.conflicts.filter((item) => item.x + item.width > -20)
  game.road = game.road.filter((item) => item.x > -60 && !item.taken)

  // Mostly words to pick up by running, and a conflict to jump after every two or three.
  game.nextGap -= move
  if (game.nextGap <= 0) {
    const x = game.width + 60
    if (game.wordsUntilConflict > 0) {
      game.road.push({ x, y: 17, taken: false })
      game.wordsUntilConflict -= 1
    } else {
      const kind = CONFLICTS[Math.floor(random() * CONFLICTS.length)]
      game.conflicts.push({ x: x - kind.width / 2, ...kind, hit: false })
      if (random() < 0.4) game.road.push({ x, y: 92, taken: false })
      game.wordsUntilConflict = random() < 0.5 ? 2 : 3
    }
    game.nextGap = speed * (0.95 + random() * 0.3)
  }

  const left = WORLD.playerX + FORGIVE
  const right = WORLD.playerX + WORLD.player - FORGIVE
  for (const word of game.road) {
    if (word.x > left - 16 && word.x < right + 16 && word.y > game.y - 10 && word.y < game.y + WORLD.player + 10) {
      word.taken = true
      game.words += 1
      game.typed += 1
      if (game.typed === lineOf(game.lines).length) { game.lines += 1; game.typed = 0; game.cheer = CHEER }
    }
  }
  if (game.safe > 0) return
  const hit = game.conflicts.find((item) => !item.hit && item.x < right && item.x + item.width > left && game.y < item.height - FORGIVE)
  if (!hit) return
  hit.hit = true
  game.tries -= 1
  game.safe = SAFE
  if (game.tries === 0) game.over = true
}

/** Moves the game on by real time in small fixed steps, so it plays the same on a 60 Hz and a 144 Hz screen. */
export function advance(game: Game, seconds: number, random: () => number = Math.random) {
  game.rest += Math.min(seconds, 0.1)
  while (game.rest >= STEP && !game.over) { game.rest -= STEP; step(game, random) }
}
