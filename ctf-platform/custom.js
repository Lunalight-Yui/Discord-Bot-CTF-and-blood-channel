// custom.js -> customize your own ctfd

const CHALL_PATH = process.env.CUSTOM_CHALL_PATH || '/api/v1/challenges'
const SOLVE_PATH = process.env.CUSTOM_SOLVE_PATH || '/api/v1/challenges/{id}/solves'
const FREEZE_PATH = process.env.CUSTOM_FREEZE_PATH || '/api/v1/configs'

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

function createCustomAdapter(baseUrl, token = null) {
  const cleanBase = String(baseUrl ?? '').trim().replace(/\/+$/, '')
  const headers = { accept: 'application/json' }
  if (token) headers.Authorization = `Token ${token}`

  async function get(path) {
    const res = await fetch(`${cleanBase}${path}`, { headers, signal: AbortSignal.timeout(15000) })
    if (!res.ok) return null
    return res.json().catch(() => null)
  }

  function asList(body) {
    if (Array.isArray(body)) return body
    if (body?.success && Array.isArray(body.data)) return body.data
    if (body?.data && Array.isArray(body.data.solves)) return body.data.solves
    return []
  }

  return {
    name: () => 'custom',

    async getChallenges() {
      const list = asList(await get(CHALL_PATH))
      return list.map((c, i) => ({
        id: String(c.id ?? i),
        name: c.name ?? c.title ?? `chall-${i}`,
        category: c.category ?? 'uncategorized',
        points: c.points ?? c.value ?? 0,
      }))
    },

    async getSolves(challId) {
      const list = asList(await get(SOLVE_PATH.replace('{id}', challId)))
      return list.map((s, i) => ({
        id: `${challId}-${s.account_id ?? s.user_id ?? s.id ?? i}`,
        account_id: String(s.account_id ?? s.user_id ?? s.id ?? i),
        name: s.name ?? s.team_name ?? s.user_name ?? `unknown-${i}`,
        date: s.date ?? s.created_at ?? new Date(Date.now() - i).toISOString(),
      })).sort((a, b) => new Date(a.date) - new Date(b.date))
    },

    async getFreezeTime() {
      const cfg = await get(FREEZE_PATH)
      if (!cfg) return null
      const { start, freeze } = parseConfigMap(cfg.data ?? cfg)
      const startMs = toMs(start)
      const freezeMs = toMs(freeze)
      const now = Date.now()
      if (startMs && now < startMs) return now
      if (freezeMs && now >= freezeMs) return freezeMs
      return null
    },

    async getEndTime() {
      const cfg = await get(FREEZE_PATH)
      if (!cfg) return null
      const data = parseConfigMap(cfg.data ?? cfg)
      return toMs(data.endTime ?? data.end)
    },
  }
}

module.exports = { createCustomAdapter }
