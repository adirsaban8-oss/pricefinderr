import { SearchResult, PlatformConfig, SearchResponse } from '@/types'

const PLATFORMS: PlatformConfig[] = [
  { name: 'AliExpress', site: 'aliexpress.com', emoji: '🛍️' },
  { name: 'Temu', site: 'temu.com', emoji: '🎯' },
  { name: 'Alibaba', site: 'alibaba.com', emoji: '🏭' },
  { name: 'Amazon', site: 'amazon.com', emoji: '📦' },
  { name: 'eBay', site: 'ebay.com', emoji: '🔨' },
]

interface CSEItem {
  title: string
  link: string
  snippet: string
  pagemap?: {
    cse_thumbnail?: Array<{ src: string }>
    offer?: Array<{ price: string; pricecurrency: string }>
    product?: Array<{ name: string }>
  }
}

interface CSEResponse {
  items?: CSEItem[]
  error?: { message: string }
}

function extractPrice(snippet: string, title: string): { price: string | null; numeric: number | null; currency: string } {
  const text = `${snippet} ${title}`

  const pricePatterns = [
    { regex: /\$\s*[\d,]+\.?\d*/g, currency: 'USD' },
    { regex: /USD\s*[\d,]+\.?\d*/gi, currency: 'USD' },
    { regex: /[\d,]+\.?\d*\s*USD/gi, currency: 'USD' },
    { regex: /€\s*[\d,]+\.?\d*/g, currency: 'EUR' },
    { regex: /¥\s*[\d,]+/g, currency: 'CNY' },
    { regex: /£\s*[\d,]+\.?\d*/g, currency: 'GBP' },
  ]

  for (const { regex, currency } of pricePatterns) {
    const matches = text.match(regex)
    if (matches && matches.length > 0) {
      // Pick the first reasonable price (not too low, not too high — avoid years like 2024)
      for (const match of matches) {
        const numericStr = match.replace(/[^0-9.]/g, '')
        const numeric = parseFloat(numericStr)
        if (numeric > 0.5 && numeric < 100000) {
          return { price: match.trim(), numeric, currency }
        }
      }
    }
  }

  return { price: null, numeric: null, currency: 'USD' }
}

async function searchPlatform(
  platform: PlatformConfig,
  query: string,
  apiKey: string,
  cseId: string
): Promise<SearchResult[]> {
  const encodedQuery = encodeURIComponent(`${query} site:${platform.site}`)
  const url = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${cseId}&q=${encodedQuery}&num=3`

  console.log(`[Search] Searching ${platform.name} for: "${query}"`)

  try {
    const response = await fetch(url)
    const data: CSEResponse = await response.json()

    if (data.error) {
      const msg = data.error.message
      console.error(`[Search] ${platform.name} error:`, msg)
      // Surface quota errors upstream instead of silently dropping
      if (msg?.toLowerCase().includes('quota') || msg?.toLowerCase().includes('rate limit')) {
        throw new Error(`מכסת ה-API של Google אזלה. נסה שוב מאוחר יותר.`)
      }
      return []
    }

    if (!data.items || data.items.length === 0) {
      console.log(`[Search] No results from ${platform.name}`)
      return []
    }

    return data.items.map((item): SearchResult => {
      // Try structured price data first
      const structuredPrice = item.pagemap?.offer?.[0]?.price
      const structuredCurrency = item.pagemap?.offer?.[0]?.pricecurrency || 'USD'

      let priceData: { price: string | null; numeric: number | null; currency: string }

      if (structuredPrice) {
        const numeric = parseFloat(structuredPrice)
        priceData = {
          price: `${structuredCurrency === 'USD' ? '$' : structuredCurrency}${numeric.toFixed(2)}`,
          numeric,
          currency: structuredCurrency,
        }
      } else {
        priceData = extractPrice(item.snippet || '', item.title || '')
      }

      const thumbnail = item.pagemap?.cse_thumbnail?.[0]?.src || null

      console.log(`[Search] ${platform.name} result: "${item.title.slice(0, 50)}..." | Price: ${priceData.price}`)

      return {
        platform: platform.name,
        platformEmoji: platform.emoji,
        productTitle: item.title,
        price: priceData.price,
        priceNumeric: priceData.numeric,
        currency: priceData.currency,
        url: item.link,
        thumbnail,
        inStock: priceData.price !== null,
      }
    })
  } catch (err) {
    console.error(`[Search] ${platform.name} fetch error:`, err)
    return []
  }
}

export async function searchAllPlatforms(
  query: string,
  description?: string
): Promise<SearchResponse> {
  const apiKey = process.env.GOOGLE_API_KEY
  const cseId = process.env.GOOGLE_CSE_ID

  if (!apiKey || !cseId) {
    throw new Error('Google API credentials not configured')
  }

  const fullQuery = description ? `${query} ${description}` : query
  console.log(`[Search] Starting search for: "${fullQuery}"`)

  // Search all platforms in parallel
  const platformResults = await Promise.all(
    PLATFORMS.map(platform => searchPlatform(platform, fullQuery, apiKey, cseId))
  )

  const allResults = platformResults.flat()

  // Sort: results with prices first (ascending), then results without prices
  const withPrice = allResults
    .filter(r => r.priceNumeric !== null)
    .sort((a, b) => (a.priceNumeric || 0) - (b.priceNumeric || 0))

  const withoutPrice = allResults.filter(r => r.priceNumeric === null)
  const results = [...withPrice, ...withoutPrice]

  console.log(`[Search] Total results: ${results.length} (${withPrice.length} with prices)`)

  return {
    results,
    query: fullQuery,
    totalFound: results.length,
  }
}
