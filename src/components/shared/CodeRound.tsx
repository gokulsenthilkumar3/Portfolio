'use client'

import { useEffect, useRef, useState } from 'react'
import { CityScene } from '@/components/shared/CityScene'
import { TopScores, useScores } from '@/components/shared/TopScores'
import { LEVELS, type Puzzle } from '@/config/puzzles'
import { TRIES, check, expectedOutput, newRound, scoreRound, type Answer, type Question } from '@/lib/commit-city'

/** The working answer, shown when a round ends on a question. */
function solution({ kind, code, options, answer, fix }: Puzzle) {
  if (kind === 'order') return code.join('\n')
  return kind === 'bug' ? fix!.trim() : options![answer!]
}

const KIND_HELP = { fill: 'Choose what belongs in the gap.', order: 'Click the lines in the order they should run.', output: 'Choose the output.', bug: 'Click the line you would change.' }

export function CodeRound() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Answer[]>([])
  const [placed, setPlaced] = useState<number[]>([])
  const [moved, setMoved] = useState(0) // how many questions the player has left behind
  const { best, board, save } = useScores('code')
  const heading = useRef<HTMLHeadingElement>(null)
  const forward = useRef<HTMLButtonElement>(null)

  const { score, solved, misses } = scoreRound(answers)!
  const question = questions[moved]
  const puzzle = question?.puzzle
  const picks = answers[moved]?.picks ?? []
  const pick = picks.at(-1)
  const result = puzzle && pick !== undefined ? check(puzzle, pick) : null
  const lost = misses >= TRIES
  const finished = questions.length > 0 && !question
  const over = lost || finished

  useEffect(() => { if (question) heading.current?.focus({ preventScroll: true }) }, [question])
  const settled = Boolean(result?.right) || over
  useEffect(() => { if (settled) forward.current?.focus({ preventScroll: true }) }, [settled])

  const start = () => { setQuestions(newRound()); setAnswers([]); setPlaced([]); setMoved(0) }

  const choose = (value: string) => {
    if (!puzzle || settled || picks.includes(value)) return
    const next = [...answers.slice(0, moved), { id: puzzle.id, picks: [...picks, value] }]
    setAnswers(next)
    // Saved after every right answer, so closing the page does not lose the score.
    if (check(puzzle, value).right) save(scoreRound(next)!.score, { answers: next })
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
        <span>Best <b data-testid="city-best">{Math.max(best, score)}</b></span>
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

      <TopScores board={board} />
    </div>
  )
}
