// ctfd.js -> Documentation CTFd (https://ctfd.io)

function toMs(raw) {
  if (raw == null || raw === '') return null
  const n = Number(raw)
  if (!Number.isFinite(n) || n <= 0) return null
  return n < 1e12 ? n * 1000 : n
}

function parseConfigMap(data) {
  if (!data) return {}
  if (Array.isArray(data)) {
    const out = {}
    for (const item of data) {
      if (item && typeof item.key === 'string') out[item.key] = item.value
    }
    return out
  }
  return typeof data === 'object' ? data : {}
}

function createCTFdAdapter(baseUrl, token = null) {
  const cleanBase = String(baseUrl ?? '').trim().replace(/\/+$/, '')
  const headers = { accept: 'application/json' }
  if (token) headers.Authorization = `Token ${token}`

  async function get(path) {
    const res = await fetch(`${cleanBase}${path}`, { headers, signal: AbortSignal.timeout(15000) })
    if (!res.ok) return null
    return res.json().catch(() => null)
  }

  return {
    name: () => 'ctfd',

    async getChallenges() {
      const body = await get('/api/v1/challenges')
      if (!body?.success || !Array.isArray(body.data)) return []
      return body.data.map(c => ({
        id: String(c.id),
        name: c.name,
        category: c.category || 'uncategorized',
        points: c.value ?? 0,
      }))
    },

    async getSolves(challId) {
      const body = await get(`/api/v1/challenges/${challId}/solves`)
      if (!body?.success) return []
      const list = Array.isArray(body.data?.solves)
        ? body.data.solves
        : (Array.isArray(body.data) ? body.data : [])
      return list.map((s, i) => ({
        id: `${challId}-${s.account_id}`,
        account_id: String(s.account_id),
        name: s.name ?? s.user?.name ?? `team-${s.account_id}`,
        date: s.date ?? new Date(Date.now() - i).toISOString(),
      })).sort((a, b) => new Date(a.date) - new Date(b.date))
    },

    async getFreezeTime() {
      const cfg = await get('/api/v1/configs')
      if (!cfg?.success) return null
      const { start, freeze } = parseConfigMap(cfg.data)
      const startMs = toMs(start)
      const freezeMs = toMs(freeze)
      const now = Date.now()
      // not started yet: treat as "no one can solve yet"
      if (startMs && now < startMs) return now
      // freeze on
      if (freezeMs && now >= freezeMs) return freezeMs
      return null
    },

    async getEndTime() {
      const cfg = await get('/api/v1/configs')
      if (!cfg?.success) return null
      const { end } = parseConfigMap(cfg.data)
      return toMs(end)
    },
  }
}

module.exports = { createCTFdAdapter }
