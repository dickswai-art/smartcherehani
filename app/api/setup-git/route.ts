import { NextRequest, NextResponse } from 'next/server'
import { exec } from 'child_process'
import { promisify } from 'util'
import { writeFile, readFile } from 'fs/promises'
import { join } from 'path'

const run = promisify(exec)

// Save GitHub token to git credentials + configure remote
export async function POST(req: NextRequest) {
  try {
    const { token, repo } = await req.json()
    if (!token || !repo) return NextResponse.json({ error: 'missing' }, { status: 400 })

    const home = process.env.HOME || '/root'
    const credFile = join(home, '.git-credentials')

    // Store token in git credential file
    const url = new URL(repo)
    const cred = `https://${token}@${url.host}\n`
    await writeFile(credFile, cred, { mode: 0o600 })

    // Configure git to use this credential file
    await run(`git config --global credential.helper store`)
    await run(`git config --global user.name "SmartCherehani Deploy"`)
    await run(`git config --global user.email "deploy@smartcherehani.local"`)

    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
