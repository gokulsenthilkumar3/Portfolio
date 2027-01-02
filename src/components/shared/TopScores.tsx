'use client'

import { useCallback, useEffect, useState } from 'react'

type Board = { available: boolean; players?: number; top?: { name: string; score: number; you: boolean }[]; you?: { name: string; score: number; rank: number } | null }
export type Game = 'city' | 'code'

function readBest(key: string) {
  try { return Math.max(0, Number(localStorage.getItem(key)) || 0) } catch { return 0 }
}

/** The best score on this device and the shared board of one game. */
export function useScores(game: Game) {
  const key = `commit-city-best-${game}`
  const [best, setBest] = useState(() => readBest(key))
  const [board, setBoard] = useState<Board | null>(null)

  useEffect(() => {
    fetch(`/api/scores/?game=${game}`, { cache: 'no-store' }).then((reply) => reply.json()).then(setBoard).catch(() => setBoard({ available: false }))
  }, [game])

  /** Sends the moves of the round. The server works out the score itself. */
  const save = useCallback((score: number, round: object) => {
    setBest((old) => Math.max(old, score))
    try { if (score > readBest(key)) localStorage.setItem(key, String(score)) } catch { /* private window: the score lasts until the page closes */ }
    fetch('/api/scores/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game, ...round }) })
      .then((reply) => reply.ok ? reply.json() : null).then((saved) => { if (saved) setBoard(saved) }).catch(() => {})
  }, [game, key])

  return { best: Math.max(best, board?.you?.score ?? 0), board, save }
}

export function TopScores({ board }: { board: Board | null }) {
  if (!board?.available) return null
  const { top = [], you, players } = board
  return (
    <section className="city__board" aria-labelledby="city-board">
      <h3 id="city-board">Top scores</h3>
      {top.length ? (
        <ol>{top.map((row, index) => <li key={index} data-you={row.you || undefined}><span>{row.name}{row.you && ' (you)'}</span><b>{row.score}</b></li>)}</ol>
      ) : <p>No scores yet. Yours can be the first.</p>}
      {you && you.rank > top.length && <p>You are {you.name}, number {you.rank} of {players} with {you.score} points.</p>}
      <p className="city__note">Scores belong to your internet connection, so people on the same network share one. Your IP address is scrambled before it is saved and is never shown.</p>
    </section>
  )
}
