import { SearchResult, PlatformConfig, SearchResponse } from '@/types'

const PLATFORMS: PlatformConfig[] = [
  { name: 'AliExpress', site: 'aliexpress.com', emoji: '🛍️' },
  { name: 'Temu', site: 'temu.com', emoji: '🎯' },
  { name: 'Alibaba', site: 'alibaba.com', emoji: '🏭' },
  { name: 'Amazon', site: 'amazon.com', emoji: '📦' },
  { name: 'eBay', site: 'ebay.com', emoji: '🔨' },
]

interface SerpOrganicResult {
  position?: number
  title: string
  link: string
  displayed_link?: string
  snippet?: string
  thumbnail?: string
  rich_snippet?: {
    top?: {
      detected_extensions?: { price?: number; currency?: string }
      extensions?: string[]
    }
  }
}

interface SerpInlineProduct {
  title: string
  link: string
  source?: string
  price?: string
  extracted_price?: number
  thumbnail?: string
}

interface SerpShoppingResult {
  position?: number
  title: string
  link: string
  source?: string
  price?: string
  extracted_price?: number
  thumbnail?: string
}

interface SerpResponse {
  organic_results?: SerpOrganicResult[]
  inline_products?: SerpInlineProduct[]
  shopping_results?: SerpShoppingResult[]
  error?: string
  search_metadata?: { status: string }
}

function extractPriceFromText(text: string): { price: string | null; numeric: number | null; currency: string } {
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

function detectPlatform(link: string, source?: string): PlatformConfig | null {
  const haystack = `${link} ${source || ''}`.toLowerCase()
  for (const p of PLATFORMS) {
    if (haystack.includes(p.site)) return p
  }
  return null
}

async function searchPlatformViaSerpApi(
  platform: PlatformConfig,
  query: string,
  apiKey: string
): Promise<SearchResult[]> {
  const params = new URLSearchParams({
    engine: 'google',
    q: `${query} site:${platform.site}`,
    api_key: apiKey,
    num: '5',
    hl: 'en',
    gl: 'us',
  })

  const url = `https://serpapi.com/search.json?${params.toString()}`
  console.log(`[Search] SerpAPI search ${platform.name}: "${query}"`)

  try {
    const response = await fetch(url)
    const data: SerpResponse = await response.json()

    if (data.error) {
      console.error(`[Search] ${platform.name} SerpAPI error:`, data.error)
      if (data.error.toLowerCase().includes('quota') || data.error.toLowerCase().includes('limit')) {
        throw new Error('מכסת ה-API של SerpAPI אזלה. נסה שוב מאוחר יותר.')
      }
      return []
    }

    const items = data.organic_results || []
    if (items.length === 0) {
      console.log(`[Search] No SerpAPI results from ${platform.name}`)
      return []
    }

    return items.slice(0, 3).map((item): SearchResult => {
      const text = `${item.title} ${item.snippet || ''} ${(item.rich_snippet?.top?.extensions || []).join(' ')}`
      const structuredPrice = item.rich_snippet?.top?.detected_extensions?.price
      const structuredCurrency = item.rich_snippet?.top?.detected_extensions?.currency || 'USD'

      let priceData: { price: string | null; numeric: number | null; currency: string }

      if (structuredPrice) {
        priceData = {
          price: `${structuredCurrency === 'USD' ? '$' : structuredCurrency}${structuredPrice.toFixed(2)}`,
          numeric: structuredPrice,
          currency: structuredCurrency,
        }
      } else {
        priceData = extractPriceFromText(text)
      }

      console.log(`[Search] ${platform.name} → "${item.title.slice(0, 50)}..." | Price: ${priceData.price}`)

      return {
        platform: platform.name,
        platformEmoji: platform.emoji,
        productTitle: item.title,
        price: priceData.price,
        priceNumeric: priceData.numeric,
        currency: priceData.currency,
        url: item.link,
        thumbnail: item.thumbnail || null,
        inStock: priceData.price !== null,
      }
    })
  } catch (err) {
    console.error(`[Search] ${platform.name} SerpAPI fetch error:`, err)
    if (err instanceof Error && err.message.includes('מכסת')) throw err
    return []
  }
}

async function searchShoppingViaSerpApi(query: string, apiKey: string): Promise<SearchResult[]> {
  const params = new URLSearchParams({
    engine: 'google_shopping',
    q: query,
    api_key: apiKey,
    num: '20',
    hl: 'en',
    gl: 'us',
  })

  const url = `https://serpapi.com/search.json?${params.toString()}`
  console.log(`[Search] SerpAPI Shopping search: "${query}"`)

  try {
    const response = await fetch(url)
    const data: SerpResponse = await response.json()

    if (data.error) {
      console.error('[Search] Shopping SerpAPI error:', data.error)
      return []
    }

    const items = data.shopping_results || []
    console.log(`[Search] Shopping results: ${items.length}`)

    return items
      .map((item): SearchResult | null => {
        const platform = detectPlatform(item.link, item.source)
        if (!platform) return null

        const numeric = item.extracted_price ?? null
        const price = item.price || (numeric !== null ? `$${numeric.toFixed(2)}` : null)

        return {
          platform: platform.name,
          platformEmoji: platform.emoji,
          productTitle: item.title,
          price,
          priceNumeric: numeric,
          currency: 'USD',
          url: item.link,
          thumbnail: item.thumbnail || null,
          inStock: numeric !== null,
        }
      })
      .filter((r): r is SearchResult => r !== null)
  } catch (err) {
    console.error('[Search] Shopping fetch error:', err)
    return []
  }
}

export async function searchAllPlatforms(
  query: string,
  description?: string
): Promise<SearchResponse> {
  const serpApiKey = process.env.SERPAPI_KEY

  if (!serpApiKey) {
    throw new Error('SERPAPI_KEY is not configured. Sign up at serpapi.com and add it to .env.local')
  }

  const fullQuery = description ? `${query} ${description}` : query
  console.log(`[Search] Starting SerpAPI search for: "${fullQuery}"`)

  // Strategy: Run Google Shopping search (catches all platforms in one call)
  // + per-platform organic searches (fills in gaps)
  const [shoppingResults, ...platformResults] = await Promise.all([
    searchShoppingViaSerpApi(fullQuery, serpApiKey),
    ...PLATFORMS.map(p => searchPlatformViaSerpApi(p, fullQuery, serpApiKey)),
  ])

  const allResults = [...shoppingResults, ...platformResults.flat()]

  // Dedupe by URL
  const seenUrls = new Set<string>()
  const dedupedResults = allResults.filter(r => {
    if (seenUrls.has(r.url)) return false
    seenUrls.add(r.url)
    return true
  })

  // Sort: results with prices first (ascending), then without
  const withPrice = dedupedResults
    .filter(r => r.priceNumeric !== null)
    .sort((a, b) => (a.priceNumeric || 0) - (b.priceNumeric || 0))

  const withoutPrice = dedupedResults.filter(r => r.priceNumeric === null)
  const results = [...withPrice, ...withoutPrice]

  console.log(`[Search] Total: ${results.length} (${withPrice.length} priced)`)

  return {
    results,
    query: fullQuery,
    totalFound: results.length,
  }
}
