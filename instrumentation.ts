export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { ensureSchema } = await import('@/lib/ensure-schema')
    try {
      await ensureSchema()
      console.log('[smartcherehani] schema ensured')
    } catch (e) {
      console.error('[smartcherehani] schema ensure failed:', (e as Error).message)
    }
  }
}
