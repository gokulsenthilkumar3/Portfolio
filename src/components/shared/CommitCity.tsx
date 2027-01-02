'use client'

import { useEffect, useRef, useState } from 'react'
import { Heart, Lightbulb } from 'lucide-react'
import { CityScene } from '@/components/shared/CityScene'
import { CodeText } from '@/components/shared/CodeText'
import { LESSONS, TOPICS, explainError, type Idea, type Topic } from '@/config/lessons'
import { LEVELS, puzzles, type Puzzle } from '@/config/puzzles'
import { STREAK, TRIES, check, expectedOutput, newRound, scoreRound, topicOf, type Answer, type Choice, type Question } from '@/lib/commit-city'

type Board = { available: boolean; players?: number; top?: { name: string; score: number; you: boolean }[]; you?: { name: string; score: number; rank: number } | null }
const BEST_KEY = 'commit-city-best'
const SOLVED_KEY = 'commit-city-solved'

function read<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? '') ?? fallback } catch { return fallback }
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* private window: it lasts until the page closes */ }
}
const readBest = () => Math.max(0, Number(read(BEST_KEY, 0)) || 0)
function readSolved() {
  const ids = read<unknown>(SOLVED_KEY, [])
  return new Set(Array.isArray(ids) ? ids.filter((id) => puzzles.some((puzzle) => puzzle.id === id)) as string[] : [])
}

/** The working answer, shown when a round ends on a question. */
function solution({ kind, code, options, answer, fix }: Puzzle) {
  if (kind === 'order') return code.join('\n')
  return kind === 'bug' ? fix!.trim() : options![answer!]
}

const KIND_HELP = { fill: 'Choose what belongs in the gap.', order: 'Click the lines in the order they should run. Click one again to take it back.', output: 'Read the code and choose what it prints.', bug: 'Click the line you would change.' }
const PRAISE = ['Passed.', 'Clean run.', 'Exactly right.', 'Well read.', 'That works.']
const TOPIC_NAMES = Object.entries(TOPICS) as [Topic, string][]

function Lesson({ idea }: { idea: Idea }) {
  return <div className="city__lesson"><p className="city__label">Learn: {LESSONS[idea].title}</p><p>{LESSONS[idea].text}</p></div>
}

export function CommitCity() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Answer[]>([])
  const [placed, setPlaced] = useState<number[]>([])
  const [moved, setMoved] = useState(0) // how many questions the player has left behind
  const [hinted, setHinted] = useState(false) // asked for the hint before answering
  const [best, setBest] = useState(readBest)
  const [known, setKnown] = useState(readSolved)
  const [board, setBoard] = useState<Board | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const forward = useRef<HTMLButtonElement>(null)
  const output = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch('/api/scores/', { cache: 'no-store' }).then((reply) => reply.json()).then(setBoard).catch(() => setBoard({ available: false }))
  }, [])

  const { score, solved, misses, tries, streak } = scoreRound(answers)!
  const question = questions[moved]
  const puzzle = question?.puzzle
  const picks = answers[moved]?.picks ?? []
  const pick = picks.at(-1)
  const result = puzzle && pick !== undefined ? check(puzzle, pick) : null
  const lost = tries <= 0
  const finished = questions.length > 0 && !question
  const over = lost || finished
  const helped = hinted || picks.length > 1 || result?.right === false
  const settled = Boolean(result?.right) || over
  const top = Math.max(best, score, board?.you?.score ?? 0)
  const earned = result?.right ? score - scoreRound(answers.slice(0, moved))!.score : 0
  const triesBefore = scoreRound(answers.slice(0, moved))!.tries
  const missed = answers.filter((answer) => answer.hint || answer.picks.length > 1 || !check(puzzles.find(({ id }) => id === answer.id)!, answer.picks[0]).right).map(({ id }) => id)
  const ideas = [...new Set(missed.map((id) => puzzles.find((item) => item.id === id)!.idea))]

  useEffect(() => { if (question) heading.current?.focus({ preventScroll: true }) }, [question])
  useEffect(() => { if (settled) forward.current?.focus({ preventScroll: true }) }, [settled])
  // On a phone the answer buttons fill the screen, so bring the result into view.
  useEffect(() => { if (picks.length) output.current?.scrollIntoView({ block: 'nearest' }) }, [picks.length])

  const start = (choice: Choice = {}) => { setQuestions(newRound(choice)); setAnswers([]); setPlaced([]); setMoved(0); setHinted(false) }

  const choose = (value: string) => {
    if (!puzzle || settled || picks.includes(value)) return
    const next: Answer[] = [...answers.slice(0, moved), { id: puzzle.id, picks: [...picks, value], ...(hinted && { hint: true }) }]
    setAnswers(next)
    const now = scoreRound(next)!.score
    if (now > best) { setBest(now); write(BEST_KEY, now) }
    if (!check(puzzle, value).right) return
    const learned = new Set(known).add(puzzle.id)
    setKnown(learned); write(SOLVED_KEY, [...learned])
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
  const isError = /(^|\n)\w*Error(: |$)/.test(wrongOutput)
  const meaning = isError && explainError(wrongOutput)

  return (
    <div className="city" data-solved={solved}>
      <div className="city__main">
        <div className="city__screen">
          <div className="city__bar">
            <span>Score <b data-testid="city-score">{score}</b>{earned > 0 && <i key={moved} className="city__earned" aria-hidden="true">+{earned}</i>}</span>
            <span>Best <b data-testid="city-best">{top}</b></span>
            {streak > 1 && <span>In a row <b>{streak}</b></span>}
            <span className="city__tries">Tries left <b data-testid="city-tries">{tries}</b>{Array.from({ length: TRIES }, (_, index) => <Heart key={index} aria-hidden="true" data-full={index < tries || undefined} />)}</span>
          </div>
          <CityScene solved={solved} misses={misses} />
        </div>

        {!questions.length && (
          <div className="city__panel city__start">
            <p>Every question is a small program, and your answer really decides what it prints. Make a mistake and you get the real error, what it means, and a short lesson.</p>
            <button type="button" className="ed-btn-solid" onClick={() => start()}>Start coding</button>
            <div className="city__topics" role="group" aria-labelledby="city-topics">
              <h3 id="city-topics">Or pick a topic</h3>
              {TOPIC_NAMES.map(([topic, name]) => {
                const all = puzzles.filter((item) => topicOf(item) === topic)
                const done = all.filter(({ id }) => known.has(id)).length
                return <button key={topic} type="button" onClick={() => start({ topic })}><span>{name}</span><small>{done} of {all.length} solved</small><i style={{ width: `${done / all.length * 100}%` }} /></button>
              })}
            </div>
          </div>
        )}

        {puzzle && (
          <div className="city__panel" data-question={puzzle.id}>
            <p className="city__meta"><span>Question {moved + 1} of {questions.length}</span><span>{TOPICS[topicOf(puzzle)]}</span><span>{LEVELS[puzzle.level]}</span><span>{puzzle.lang}</span></p>
            <h3 ref={heading} tabIndex={-1} className="city__ask">{puzzle.ask}</h3>
            <p className="city__hint">{KIND_HELP[puzzle.kind]}</p>

            {puzzle.kind === 'bug' ? (
              <ol className="city__code" aria-label="Code">{puzzle.code.map((line, index) => {
                const fixed = result?.right && index === puzzle.answer
                return <li key={line}><button type="button" aria-disabled={settled || picks.includes(String(index))} data-state={fixed ? 'right' : picks.includes(String(index)) ? 'wrong' : undefined} onClick={() => choose(String(index))}><code><CodeText>{fixed ? puzzle.fix! : line}</CodeText></code></button></li>
              })}</ol>
            ) : puzzle.kind === 'order' ? (
              <ol className="city__code" aria-label="Your program">{puzzle.code.map((_, slot) => <li key={slot}><code><CodeText>{placed[slot] === undefined ? ' ' : puzzle.code[placed[slot]]}</CodeText></code></li>)}</ol>
            ) : (
              <ol className="city__code" aria-label="Code">{puzzle.code.map((line, index) => {
                const [before, after] = line.split('___')
                return <li key={index}><code><CodeText>{before}</CodeText>{after !== undefined && <><mark data-state={result ? result.right ? 'right' : 'wrong' : undefined}>{pick === undefined ? ' ? ' : puzzle.options![Number(pick)]}</mark><CodeText>{after}</CodeText></>}</code></li>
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

            <div ref={output} className="city__output" data-state={result ? result.right ? 'right' : 'wrong' : undefined}>
              <p className="city__label">{result || puzzle.kind === 'output' ? 'Output' : 'It should print'}</p>
              <pre role="status">{result ? result.right ? result.output : wrongOutput : puzzle.kind === 'output' ? '?' : expectedOutput(puzzle)}</pre>
              {result?.right && <p className="city__why"><strong>{helped ? 'You got it.' : PRAISE[moved % PRAISE.length]}</strong> {puzzle.why}</p>}
              {result?.right && !helped && streak % STREAK === 0 && <p className="city__why"><strong>{streak} in a row.</strong>{triesBefore < TRIES && ' You win one try back.'}</p>}
              {result && !result.right && <p className="city__why"><strong>{isError ? 'What the error means:' : puzzle.kind === 'output' ? 'Not yet.' : 'It ran, but the output is not right.'}</strong> {meaning || (puzzle.kind !== 'output' && !isError && <>It should print {expectedOutput(puzzle).replaceAll('\n', ', ')}.</>)}</p>}
              {lost && <><p className="city__why"><strong>No tries left.</strong> This works:</p><pre className="city__solution">{solution(puzzle)}</pre><p className="city__why">{puzzle.why}</p></>}
            </div>

            {helped && !lost && !result?.right && <div className="city__teach">
              <p><Lightbulb aria-hidden="true" /> <span><strong>Hint:</strong> {puzzle.hint}</span></p>
              {picks.length > 0 && <Lesson idea={puzzle.idea} />}
              <p className="city__note">With a hint, this question is worth {puzzle.level * 5} points.</p>
            </div>}

            {!over && (result?.right
              ? <button ref={forward} type="button" className="ed-btn-solid" onClick={() => { setMoved(moved + 1); setPlaced([]); setHinted(false) }}>{moved + 1 < questions.length ? 'Next question' : 'See my result'}</button>
              : !helped && <button type="button" className="city__ask-hint" onClick={() => setHinted(true)}><Lightbulb aria-hidden="true" /> Give me a hint</button>)}
          </div>
        )}

        {over && (
          <div className="city__panel city__end">
            <p className="city__title" role="status">{finished ? `You solved all ${solved} questions: ${score} points.` : solved ? `You solved ${solved} ${solved === 1 ? 'question' : 'questions'} and scored ${score} points.` : 'A tricky start. Have another go.'}</p>
            <div className="lost__actions">
              <button ref={forward} type="button" className="ed-btn-solid" onClick={() => start()}>Play again</button>
              {missed.length > 0 && <button type="button" className="ed-btn-outline" onClick={() => start({ ids: missed })}>Practise my mistakes ({missed.length})</button>}
              <button type="button" className="ed-btn-outline" onClick={() => { setQuestions([]); setAnswers([]); setMoved(0); setPlaced([]); setHinted(false) }}>Pick a topic</button>
            </div>
            {ideas.length > 0 && <div className="city__review"><h3>Worth another look</h3>{ideas.map((idea) => <Lesson key={idea} idea={idea} />)}</div>}
          </div>
        )}
      </div>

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
