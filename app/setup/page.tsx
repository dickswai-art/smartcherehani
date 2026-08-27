'use client'
import { useState } from 'react'

export default function SetupPage() {
  const [token, setToken] = useState('')
  const [repo, setRepo] = useState('https://github.com/dickswai-art/smartcherehani.git')
  const [status, setStatus] = useState('')
  const [done, setDone] = useState(false)

  const submit = async () => {
    if (!token.trim()) return
    setStatus('working')
    const res = await fetch('/api/setup-git', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: token.trim(), repo: repo.trim() }),
    })
    const data = await res.json()
    if (data.ok) {
      setDone(true)
      setStatus('')
    } else {
      setStatus('error')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'linear-gradient(135deg, #002B5B 0%, #003F80 100%)' }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <p className="text-3xl font-black" style={{ color: '#D4AF37' }}>Smart<span style={{ color: '#fff' }}>Cherehani</span></p>
          <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.6)' }}>Deploy Setup</p>
        </div>

        <div className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)' }}>
          {done ? (
            <div className="text-center">
              <p className="text-2xl mb-2">✅</p>
              <p className="font-bold text-white mb-2">Imesajiliwa!</p>
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>
                Token imehifadhiwa salama. Nenda kwenye chat uwaambie niendelee.
              </p>
            </div>
          ) : (
            <>
              <p className="text-sm font-semibold mb-1 text-white">Weave GitHub Token</p>
              <p className="text-xs mb-3" style={{ color: 'rgba(255,255,255,0.6)' }}>
                Angalia ukurasa wa GitHub unaofungua — nakili token inayoanza na <b>ghp_</b> na uiangie hapa.
              </p>
              <input
                type="password"
                placeholder="ghp_xxxxxxxx"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm mb-3"
                style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}
              />
              <input
                type="text"
                value={repo}
                onChange={(e) => setRepo(e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm mb-4"
                style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}
              />
              {status === 'error' && (
                <p className="text-xs mb-3 font-semibold" style={{ color: '#FCA5A5' }}>
                  ❌ Hitilafu. Hakikisha token na repo ni sahihi.
                </p>
              )}
              <button
                onClick={submit}
                disabled={!token.trim() || status === 'working'}
                className="w-full py-3 rounded-xl font-bold text-base disabled:opacity-50"
                style={{ background: '#D4AF37', color: '#002B5B' }}
              >
                {status === 'working' ? 'Inahifadhi...' : 'Hifadhi Token'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
