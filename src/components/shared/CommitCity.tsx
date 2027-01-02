'use client'

import { useEffect, useRef, useState } from 'react'
import { CityScene } from '@/components/shared/CityScene'
import { LEVELS, type Puzzle } from '@/config/puzzles'
import { TRIES, check, expectedOutput, newRound, scoreRound, type Answer, type Question } from '@/lib/commit-city'

type Board = { available: boolean; players?: number; top?: { name: string; score: number; you: boolean }[]; you?: { name: string; score: number; rank: number } | null }
const BEST_KEY = 'commit-city-best'

function readBest() {
  try { return Math.max(0, Number(localStorage.getItem(BEST_KEY)) || 0) } catch { return 0 }
}
function saveBest(score: number) {
  try { localStorage.setItem(BEST_KEY, String(score)) } catch { /* private window: the score lasts until the page closes */ }
}

/** The working answer, shown when a round ends on a question. */
function solution({ kind, code, options, answer, fix }: Puzzle) {
  if (kind === 'order') return code.join('\n')
  return kind === 'bug' ? fix!.trim() : options![answer!]
}

const KIND_HELP = { fill: 'Choose what belongs in the gap.', order: 'Click the lines in the order they should run.', output: 'Choose the output.', bug: 'Click the line you would change.' }

export function CommitCity() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Answer[]>([])
  const [placed, setPlaced] = useState<number[]>([])
  const [moved, setMoved] = useState(0) // how many questions the player has left behind
  const [best, setBest] = useState(readBest)
  const [board, setBoard] = useState<Board | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const forward = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    fetch('/api/scores/', { cache: 'no-store' }).then((reply) => reply.json()).then(setBoard).catch(() => setBoard({ available: false }))
  }, [])

  const { score, solved, misses } = scoreRound(answers)!
  const question = questions[moved]
  const puzzle = question?.puzzle
  const picks = answers[moved]?.picks ?? []
  const pick = picks.at(-1)
  const result = puzzle && pick !== undefined ? check(puzzle, pick) : null
  const lost = misses >= TRIES
  const finished = questions.length > 0 && !question
  const over = lost || finished
  const top = Math.max(best, score, board?.you?.score ?? 0)

  useEffect(() => { if (question) heading.current?.focus({ preventScroll: true }) }, [question])
  const settled = Boolean(result?.right) || over
  useEffect(() => { if (settled) forward.current?.focus({ preventScroll: true }) }, [settled])

  const start = () => { setQuestions(newRound()); setAnswers([]); setPlaced([]); setMoved(0) }

  const choose = (value: string) => {
    if (!puzzle || settled || picks.includes(value)) return
    const next = [...answers.slice(0, moved), { id: puzzle.id, picks: [...picks, value] }]
    setAnswers(next)
    const now = scoreRound(next)!.score
    if (now > best) { setBest(now); saveBest(now) }
    if (!check(puzzle, value).right) return
    // Saved after every right answer, so closing the page does not lose the score.
    fetch('/api/scores/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ answers: next }) })
      .then((reply) => reply.ok ? reply.json() : null).then((saved) => { if (saved) setBoard(saved) }).catch(() => {})
  }

  const place = (line: number) => {
    if (!puzzle || settled) return
    const fresh = placed.length === puzzle.code.length ? [line] : placed.includes(line) ? placed.filter((item) => item !== line) : [...placed, line]
    setPlaced(fresh)
    if (fresh.length === puzzle.code.length) choose(fresh.join(''))
  }

  const wrongOutput = result && !result.right && puzzle
    ? puzzle.kind === 'output' ? `Not this one. It does not print ${puzzle.options![Number(pick)].replaceAll('\n', ', ')}.`
      : result.output || '(nothing is printed)'
    : ''
  const isError = /(^|\n)\w*Error: /.test(wrongOutput)

  return (
    <div className="city" data-solved={solved}>
      <div className="city__bar">
        <span>Score <b data-testid="city-score">{score}</b></span>
        <span>Best <b data-testid="city-best">{top}</b></span>
        <span>Tries left <b data-testid="city-tries">{TRIES - misses}</b></span>
      </div>
      <CityScene solved={solved} misses={misses} />

      {!questions.length && (
        <div className="city__panel city__start">
          <p>Each question shows a small program. Your answer really decides what it prints: the right output or the real error.</p>
          <button type="button" className="ed-btn-solid" onClick={start}>Start coding</button>
        </div>
      )}

      {puzzle && (
        <div className="city__panel" data-question={puzzle.id}>
          <p className="city__meta">Question {moved + 1}. {LEVELS[puzzle.level]}, {puzzle.lang}</p>
          <h3 ref={heading} tabIndex={-1} className="city__ask">{puzzle.ask}</h3>
          <p className="city__hint">{KIND_HELP[puzzle.kind]}</p>

          {puzzle.kind === 'bug' ? (
            <ol className="city__code" aria-label="Code">{puzzle.code.map((line, index) => {
              const fixed = result?.right && index === puzzle.answer
              return <li key={line}><button type="button" aria-disabled={settled || picks.includes(String(index))} data-state={fixed ? 'right' : picks.includes(String(index)) ? 'wrong' : undefined} onClick={() => choose(String(index))}><code>{fixed ? puzzle.fix : line}</code></button></li>
            })}</ol>
          ) : puzzle.kind === 'order' ? (
            <ol className="city__code" aria-label="Your program">{puzzle.code.map((_, slot) => <li key={slot}><code>{placed[slot] === undefined ? ' ' : puzzle.code[placed[slot]]}</code></li>)}</ol>
          ) : (
            <ol className="city__code" aria-label="Code">{puzzle.code.map((line, index) => {
              const [before, after] = line.split('___')
              return <li key={index}><code>{before}{after !== undefined && <mark data-state={result ? result.right ? 'right' : 'wrong' : undefined}>{pick === undefined ? ' ? ' : puzzle.options![Number(pick)]}</mark>}{after}</code></li>
            })}</ol>
          )}

          {puzzle.kind !== 'bug' && (
            <div className="city__options" role="group" aria-label="Answers">{question.shown.map((index) => {
              if (puzzle.kind === 'order') {
                const at = placed.indexOf(index)
                return <button key={index} type="button" aria-pressed={at >= 0} aria-disabled={settled} onClick={() => place(index)}>{at >= 0 && <span className="city__place">{at + 1}</span>}<code>{puzzle.code[index]}</code></button>
              }
              const used = picks.includes(String(index))
              return <button key={index} type="button" aria-disabled={settled || used} data-state={used ? index === puzzle.answer ? 'right' : 'wrong' : undefined} onClick={() => choose(String(index))}><code>{puzzle.options![index]}</code></button>
            })}</div>
          )}

          <div className="city__output" data-state={result ? result.right ? 'right' : 'wrong' : undefined}>
            <p className="city__label">{result ? 'Output' : puzzle.kind === 'output' ? 'Output' : 'It should print'}</p>
            <pre role="status">{result ? result.right ? result.output : wrongOutput : puzzle.kind === 'output' ? '?' : expectedOutput(puzzle)}</pre>
            {result?.right && <p className="city__why"><strong>Passed.</strong> {puzzle.why}</p>}
            {result && !result.right && !lost && <p className="city__why"><strong>{isError ? 'It stopped with an error.' : 'Not the right output.'}</strong> Try again, this question is now worth half.</p>}
            {lost && <><p className="city__why"><strong>No tries left.</strong> This works:</p><pre>{solution(puzzle)}</pre><p className="city__why">{puzzle.why}</p></>}
          </div>

          {result?.right && !over && <button ref={forward} type="button" className="ed-btn-solid" onClick={() => { setMoved(moved + 1); setPlaced([]) }}>Next question</button>}
        </div>
      )}

      {over && (
        <div className="city__panel city__end">
          <p className="city__title" role="status">{finished ? `You solved all ${solved} questions: ${score} points.` : solved ? `You solved ${solved} ${solved === 1 ? 'question' : 'questions'} and scored ${score} points.` : 'A tricky start. Have another go.'}</p>
          <button ref={forward} type="button" className="ed-btn-solid" onClick={start}>Play again</button>
        </div>
      )}

      {board?.available && (
        <section className="city__board" aria-labelledby="city-board">
          <h3 id="city-board">Top scores</h3>
          {board.top!.length ? (
            <ol>{board.top!.map((row, index) => <li key={index} data-you={row.you || undefined}><span>{row.name}{row.you && ' (you)'}</span><b>{row.score}</b></li>)}</ol>
          ) : <p>No scores yet. Yours can be the first.</p>}
          {board.you && board.you.rank > board.top!.length && <p>You are {board.you.name}, number {board.you.rank} of {board.players} with {board.you.score} points.</p>}
          <p className="city__note">Scores belong to your internet connection, so people on the same network share one. Your IP address is scrambled before it is saved and is never shown.</p>
        </section>
      )}
    </div>
  )
}
