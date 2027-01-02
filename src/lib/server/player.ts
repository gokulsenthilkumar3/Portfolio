import { createHmac } from 'node:crypto'

const FIRST = ['Amber', 'Brave', 'Calm', 'Clever', 'Coral', 'Cosmic', 'Eager', 'Gentle', 'Golden', 'Happy', 'Indigo', 'Jolly', 'Kind', 'Lucky', 'Lunar', 'Mellow', 'Nimble', 'Olive', 'Quick', 'Quiet', 'Ruby', 'Silver', 'Sunny', 'Swift']
const SECOND = ['Badger', 'Crane', 'Dolphin', 'Eagle', 'Falcon', 'Fox', 'Gecko', 'Hare', 'Heron', 'Ibis', 'Koala', 'Lion', 'Lynx', 'Mongoose', 'Otter', 'Owl', 'Panda', 'Parrot', 'Peacock', 'Robin', 'Seal', 'Tiger', 'Turtle', 'Wolf']

/** Home networks keep the first half of an IPv6 address and change the rest every day. */
function network(ip: string) {
  const plain = ip.replace(/^::ffff:/i, '')
  if (!plain.includes(':')) return plain
  const [head, tail = ''] = plain.toLowerCase().split('::')
  const start = head.split(':').filter(Boolean)
  const end = tail.split(':').filter(Boolean)
  return [...start, ...Array(Math.max(0, 8 - start.length - end.length)).fill('0'), ...end].slice(0, 4).join(':')
}

/**
 * Recognises a visitor by IP address without keeping the address: only a keyed
 * hash is stored, and it cannot be turned back without the site's own secret.
 */
export function playerId(ip: string): string | null {
  const secret = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'local')
  return secret ? createHmac('sha256', secret).update(`commit-city:${network(ip)}`).digest('hex').slice(0, 24) : null
}

/** A friendly name that always belongs to the same player. */
export function playerName(id: string): string {
  return `${FIRST[parseInt(id.slice(0, 6), 16) % FIRST.length]} ${SECOND[parseInt(id.slice(6, 12), 16) % SECOND.length]}`
}
