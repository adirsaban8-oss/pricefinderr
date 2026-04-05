import { NextRequest, NextResponse } from 'next/server'
import { searchAllPlatforms } from '@/lib/search'

export async function POST(req: NextRequest) {
  console.log('[API/search] Received request')

  try {
    const body = await req.json()
    const { query, description } = body

    if (!query || typeof query !== 'string') {
      return NextResponse.json({ error: 'Missing or invalid query' }, { status: 400 })
    }

    console.log(`[API/search] Searching for: "${query}"${description ? ` + "${description}"` : ''}`)

    const result = await searchAllPlatforms(query, description)
    console.log(`[API/search] Returning ${result.totalFound} results`)

    return NextResponse.json(result)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[API/search] Error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
