import { NextRequest, NextResponse } from 'next/server'
import { rateLimit } from '@/lib/admin/rate-limit'
import { raiseScore, readScores, scoresAvailable, type Game } from '@/lib/admin/storage'
import { scoreCities } from '@/lib/city-plan'
import { scoreRound } from '@/lib/commit-city'
import { playerId, playerName } from '@/lib/server/player'

export const dynamic = 'force-dynamic'

const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
const visitorIp = (req: NextRequest) => (req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown').split(',')[0].trim().slice(0, 128)

async function board(game: Game, player: string) {
  const { top, you, players } = await readScores(game, player)
  return {
    available: true, players,
    top: top.map(({ player: id, score }) => ({ name: playerName(id), score, you: id === player })),
    you: you && { name: playerName(player), ...you },
  }
}

export async function GET(req: NextRequest) {
  const player = playerId(visitorIp(req))
  if (!player || !scoresAvailable()) return reply({ available: false })
  const game = req.nextUrl.searchParams.get('game') === 'code' ? 'code' : 'city'
  try { return reply(await board(game, player)) } catch (error) {
    console.error('Could not read the game scores:', error)
    return reply({ available: false })
  }
}

/** Takes the moves of a round, never a score: the score is worked out here. */
export async function POST(req: NextRequest) {
  const player = playerId(visitorIp(req))
  if (!player || !scoresAvailable()) return reply({ available: false })
  if (Number(req.headers.get('content-length') || 0) > 8000) return reply({ error: 'Too large.' }, 413)
  const body = await req.json().catch(() => null)
  const game = body?.game === 'code' ? 'code' : 'city'
  const round = game === 'code' ? scoreRound(body?.answers) : scoreCities(body?.seed, body?.turns)
  if (!round) return reply({ error: 'This is not a real round.' }, 422)
  if (!(await rateLimit(`scores:${player}`, 200, 600_000)).success) return reply({ error: 'Too many requests.' }, 429)
  try {
    if (round.score > 0) await raiseScore(game, player, round.score)
    return reply(await board(game, player))
  } catch (error) {
    console.error('Could not save a game score:', error)
    return reply({ available: false })
  }
}
