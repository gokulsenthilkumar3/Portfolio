import { NextResponse } from 'next/server'
import { getPublicPortfolio } from '@/lib/server/portfolio'

export const dynamic = 'force-dynamic'

export async function GET() {
  const data = await getPublicPortfolio()
  return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store' } })
}
