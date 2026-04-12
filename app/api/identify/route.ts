import { NextRequest, NextResponse } from 'next/server'
import { identifyProduct } from '@/lib/vision'

export async function POST(req: NextRequest) {
  console.log('[API/identify] Received request')

  try {
    const formData = await req.formData()
    const imageFile = formData.get('image') as File | null
    const base64Input = formData.get('base64') as string | null
    const description = (formData.get('description') as string | null)?.trim() || undefined

    let base64Image: string

    if (base64Input) {
      base64Image = base64Input.replace(/^data:image\/[a-z]+;base64,/, '')
      console.log('[API/identify] Using provided base64 image')
    } else if (imageFile) {
      console.log('[API/identify] Converting uploaded file to base64')
      const buffer = await imageFile.arrayBuffer()
      base64Image = Buffer.from(buffer).toString('base64')
    } else {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 })
    }

    if (description) {
      console.log(`[API/identify] User hint: "${description}"`)
    }

    const result = await identifyProduct(base64Image, description)
    console.log('[API/identify] Success:', result.productName)

    return NextResponse.json(result)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[API/identify] Error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
