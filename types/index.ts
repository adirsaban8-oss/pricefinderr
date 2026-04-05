export interface SearchResult {
  platform: string
  platformEmoji: string
  productTitle: string
  price: string | null
  priceNumeric: number | null
  currency: string
  url: string
  thumbnail: string | null
  inStock: boolean
}

export interface IdentifyResponse {
  productName: string
  searchQuery: string
  confidence: number
  labels: string[]
}

export interface SearchResponse {
  results: SearchResult[]
  query: string
  totalFound: number
}

export interface PlatformConfig {
  name: string
  site: string
  emoji: string
}
