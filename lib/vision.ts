import { IdentifyResponse } from '@/types'

interface VisionLabel {
  description: string
  score: number
}

interface VisionWebEntity {
  description: string
  score: number
}

interface VisionWebImage {
  url: string
  score: number
}

interface VisionLocalizedObject {
  name: string
  score: number
}

interface VisionResponse {
  responses: Array<{
    labelAnnotations?: VisionLabel[]
    webDetection?: {
      webEntities?: VisionWebEntity[]
      bestGuessLabels?: Array<{ label: string }>
      fullMatchingImages?: VisionWebImage[]
    }
    localizedObjectAnnotations?: VisionLocalizedObject[]
    error?: { message: string }
  }>
}

export async function identifyProduct(base64Image: string): Promise<IdentifyResponse> {
  const apiKey = process.env.GOOGLE_API_KEY
  if (!apiKey) throw new Error('GOOGLE_API_KEY is not configured')

  console.log('[Vision] Sending image to Google Vision API...')

  const response = await fetch(
    `https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requests: [{
          image: { content: base64Image },
          features: [
            { type: 'LABEL_DETECTION', maxResults: 10 },
            { type: 'WEB_DETECTION', maxResults: 10 },
            { type: 'OBJECT_LOCALIZATION', maxResults: 5 },
          ],
        }],
      }),
    }
  )

  if (!response.ok) {
    const error = await response.text()
    console.error('[Vision] API error:', error)
    throw new Error(`Vision API failed: ${response.status}`)
  }

  const data: VisionResponse = await response.json()
  console.log('[Vision] Raw response received')

  const result = data.responses[0]

  if (result.error) {
    throw new Error(`Vision API error: ${result.error.message}`)
  }

  // Extract best guess from web detection first (most accurate for products)
  const bestGuess = result.webDetection?.bestGuessLabels?.[0]?.label
  const topWebEntity = result.webDetection?.webEntities?.[0]?.description
  const topLabel = result.labelAnnotations?.[0]?.description
  const topObject = result.localizedObjectAnnotations?.[0]?.name

  const productName = bestGuess || topWebEntity || topObject || topLabel || 'Unknown Product'

  // Build search query from multiple signals
  const queryParts: string[] = []

  if (topObject && topObject !== productName) queryParts.push(topObject)

  const webEntities = result.webDetection?.webEntities
    ?.filter(e => e.score > 0.5 && e.description)
    .slice(0, 3)
    .map(e => e.description) || []

  const labels = result.labelAnnotations
    ?.filter(l => l.score > 0.7 && l.description)
    .slice(0, 3)
    .map(l => l.description) || []

  // Combine for a good search query
  const allTerms = [productName, ...webEntities, ...labels]
  const seen = new Set<string>()
  const uniqueTerms = allTerms.filter(t => { if (seen.has(t)) return false; seen.add(t); return true }).slice(0, 4)
  const searchQuery = uniqueTerms.join(' ')

  const confidence = result.webDetection?.bestGuessLabels?.[0]
    ? 0.9
    : (result.labelAnnotations?.[0]?.score || 0.5)

  console.log(`[Vision] Identified: "${productName}" | Query: "${searchQuery}" | Confidence: ${confidence}`)

  return {
    productName,
    searchQuery,
    confidence,
    labels: labels,
  }
}
