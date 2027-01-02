import { NextRequest, NextResponse } from 'next/server'
import { rateLimit } from '@/lib/admin/rate-limit'
import { raiseScore, readScores, scoresAvailable } from '@/lib/admin/storage'
import { scoreRound } from '@/lib/commit-city'
import { playerId, playerName } from '@/lib/server/player'

export const dynamic = 'force-dynamic'

const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
const visitorIp = (req: NextRequest) => (req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown').split(',')[0].trim().slice(0, 128)

async function board(player: string) {
  const { top, you, players } = await readScores(player)
  return {
    available: true, players,
    top: top.map(({ player: id, score }) => ({ name: playerName(id), score, you: id === player })),
    you: you && { name: playerName(player), ...you },
  }
}

export async function GET(req: NextRequest) {
  const player = playerId(visitorIp(req))
  if (!player || !scoresAvailable()) return reply({ available: false })
  try { return reply(await board(player)) } catch (error) {
    console.error('Could not read the game scores:', error)
    return reply({ available: false })
  }
}

/** Takes the answers of a round, never a score: the score is worked out here. */
export async function POST(req: NextRequest) {
  const player = playerId(visitorIp(req))
  if (!player || !scoresAvailable()) return reply({ available: false })
  if (Number(req.headers.get('content-length') || 0) > 16_000) return reply({ error: 'Too large.' }, 413)
  const body = await req.json().catch(() => null)
  const round = scoreRound(body?.answers)
  if (!round) return reply({ error: 'These answers are not a real round.' }, 422)
  if (!(await rateLimit(`scores:${player}`, 200, 600_000)).success) return reply({ error: 'Too many requests.' }, 429)
  try {
    if (round.score > 0) await raiseScore(player, round.score)
    return reply(await board(player))
  } catch (error) {
    console.error('Could not save a game score:', error)
    return reply({ available: false })
  }
}
