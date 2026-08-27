import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const base64 = buffer.toString('base64')
    const dataUri = `data:${file.type};base64,${base64}`

    // Upload to OSS via reactus
    const reactusBase = process.env.REACTUS_BASE_URL
    const apiKey = process.env.BTY_LLM_SERVER_API_KEY
    const projectId = process.env.HAPPYSEEDS_PROJECT_ID

    const uploadRes = await fetch(`${reactusBase}/v1/llm_server/upload_base64_file`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey || '',
      },
      body: JSON.stringify({ project_id: projectId, content: dataUri }),
    })

    const uploadJson = await uploadRes.json() as { success: boolean; data: string; message?: string }

    if (!uploadJson.success) {
      return NextResponse.json({ error: uploadJson.message || 'Upload failed' }, { status: 500 })
    }

    return NextResponse.json({ url: uploadJson.data })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
