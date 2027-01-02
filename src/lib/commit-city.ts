import { results } from '@/config/puzzle-results'
import { puzzles, type Puzzle } from '@/config/puzzles'

/** Rules of the expert round, the coding questions. The page and the server both use this file, so they always agree on a score. */
export const TRIES = 3

/** A question and every pick made for it: an option, a line, or an order such as "201". */
export type Answer = { id: string; picks: string[] }
export type Question = { puzzle: Puzzle; shown: number[] }

const byId = new Map(puzzles.map((puzzle) => [puzzle.id, puzzle]))

/** What a correct program prints. */
export const expectedOutput = (puzzle: Puzzle) => results[puzzle.id].expected

/** Checks one pick and gives the output or error that it really produces. */
export function check(puzzle: Puzzle, pick: string): { right: boolean; output: string } {
  const { expected, runs } = results[puzzle.id]
  if (puzzle.kind === 'order') return { right: runs[pick] === expected, output: runs[pick] ?? '' }
  const right = pick === String(puzzle.answer)
  if (right) return { right, output: expected }
  return { right, output: puzzle.kind === 'fill' ? runs[pick] ?? '' : puzzle.kind === 'bug' ? runs.broken : '' }
}

function isPick(puzzle: Puzzle, pick: unknown): pick is string {
  if (typeof pick !== 'string') return false
  if (puzzle.kind === 'order') return Object.hasOwn(results[puzzle.id].runs, pick)
  return /^\d$/.test(pick) && Number(pick) < (puzzle.kind === 'bug' ? puzzle.code : puzzle.options!).length
}

/** 10, 20 or 30 points by level, and half after a mistake. Gives null when the answers could not come from a real round. */
export function scoreRound(answers: unknown): { score: number; solved: number; misses: number } | null {
  if (!Array.isArray(answers) || answers.length > puzzles.length) return null
  const seen = new Set<string>()
  let score = 0, solved = 0, misses = 0
  for (const [index, answer] of answers.entries()) {
    const puzzle = byId.get(answer?.id)
    if (!puzzle || seen.has(puzzle.id) || !Array.isArray(answer.picks) || !answer.picks.length || answer.picks.length > TRIES + 1) return null
    seen.add(puzzle.id)
    if (misses >= TRIES) return null
    for (const [turn, pick] of answer.picks.entries()) {
      if (!isPick(puzzle, pick) || misses >= TRIES) return null
      const last = turn === answer.picks.length - 1
      if (!check(puzzle, pick).right) { misses += 1; if (last && index < answers.length - 1) return null; continue }
      if (!last) return null
      solved += 1
      score += puzzle.level * (turn ? 5 : 10)
    }
  }
  return { score, solved, misses }
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]]
  }
  return copy
}

/** Four beginner questions, five intermediate, six advanced, then everything that is left. */
export function newRound(random: () => number = Math.random): Question[] {
  const levels = ([1, 2, 3] as const).map((level) => shuffle(puzzles.filter((puzzle) => puzzle.level === level), random))
  const first = [4, 5, 6].flatMap((count, index) => levels[index].splice(0, count))
  return [...first, ...shuffle(levels.flat(), random)].map((puzzle) => {
    const items = (puzzle.kind === 'order' ? puzzle.code : puzzle.options ?? []).map((_, index) => index)
    let shown = shuffle(items, random)
    // Never show the lines already in a working order.
    while (puzzle.kind === 'order' && check(puzzle, shown.join('')).right) shown = shuffle(items, random)
    return { puzzle, shown }
  })
}
