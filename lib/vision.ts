import { IdentifyResponse } from '@/types'

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>
    }
    finishReason?: string
  }>
  error?: {
    code: number
    message: string
    status: string
  }
}

const IDENTIFY_PROMPT = `You are a product identification expert for a shopping comparison app.

Analyze the product in this image and return a JSON object with the following fields:
- "productName": A clear, specific name of the product in English (e.g. "Stanley Bostitch Red Desk Stapler", not just "Office Supply")
- "searchQuery": A concise English search query (3-6 words) optimized for finding this exact product on shopping sites like Amazon, AliExpress, eBay. Include key features like brand, model, color, size if visible. Avoid generic words like "product", "item", "thing".
- "confidence": A number between 0 and 1 indicating how confident you are in the identification
- "category": Brief category (e.g. "electronics", "kitchen", "office", "clothing", "toys")

{USER_HINT}

IMPORTANT:
- Return ONLY valid JSON, no markdown, no backticks, no explanation
- Focus on what the product IS, not the background or scene
- If multiple products are visible, focus on the main/largest one
- Use English for searchQuery even if the product packaging is in another language

Example output:
{"productName":"Apple AirPods Pro 2nd Generation","searchQuery":"Apple AirPods Pro 2","confidence":0.95,"category":"electronics"}`

export async function identifyProduct(
  base64Image: string,
  userDescription?: string
): Promise<IdentifyResponse> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY is not configured')

  console.log('[Vision] Sending image to Gemini 2.5 Flash...')

  const userHint = userDescription?.trim()
    ? `The user provided this hint about the product: "${userDescription}". Use this hint to guide your identification, especially if the image is ambiguous.`
    : ''

  const prompt = IDENTIFY_PROMPT.replace('{USER_HINT}', userHint)

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            { inline_data: { mime_type: 'image/jpeg', data: base64Image } },
          ],
        }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 512,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              productName: { type: 'STRING' },
              searchQuery: { type: 'STRING' },
              confidence: { type: 'NUMBER' },
              category: { type: 'STRING' },
            },
            required: ['productName', 'searchQuery', 'confidence'],
          },
          thinkingConfig: {
            thinkingBudget: 0,
          },
        },
      }),
    }
  )

  if (!response.ok) {
    const errText = await response.text()
    console.error('[Vision] Gemini API error:', errText)
    throw new Error(`Gemini API failed: ${response.status}`)
  }

  const data: GeminiResponse = await response.json()

  if (data.error) {
    throw new Error(`Gemini error: ${data.error.message}`)
  }

  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text
  if (!rawText) {
    throw new Error('Gemini returned no content')
  }

  console.log('[Vision] Gemini raw response:', rawText.slice(0, 200))

  // Parse the JSON response — Gemini with responseMimeType='application/json' should give clean JSON
  let parsed: { productName?: string; searchQuery?: string; confidence?: number; category?: string }
  try {
    // Strip markdown fences if present (shouldn't be needed but just in case)
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim()
    parsed = JSON.parse(cleaned)
  } catch (err) {
    console.error('[Vision] Failed to parse Gemini JSON:', rawText)
    throw new Error('Gemini returned invalid JSON')
  }

  const productName = parsed.productName?.trim() || 'Unknown Product'
  const searchQuery = parsed.searchQuery?.trim() || productName
  const confidence = typeof parsed.confidence === 'number'
    ? Math.max(0, Math.min(1, parsed.confidence))
    : 0.7

  console.log(`[Vision] ✓ Identified: "${productName}" | Query: "${searchQuery}" | Confidence: ${confidence}`)

  return {
    productName,
    searchQuery,
    confidence,
    labels: parsed.category ? [parsed.category] : [],
  }
}
