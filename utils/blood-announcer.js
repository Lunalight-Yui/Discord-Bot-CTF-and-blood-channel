// blood-announcer.js - announce first/second/third blood + submission tracking

const fs = require('node:fs')
const path = require('node:path')
const { EmbedBuilder } = require('discord.js')
const { resolvePlatformClient } = require('../ctf-platform')

const POLL_MS = Number(process.env.BLOOD_POLL_MS) || 30000
const CATCHUP_MS = Number(process.env.BLOOD_CATCHUP_MS) || 1500
const STATE_PATH = path.join(__dirname, '..', 'data', 'blood-state.json')
const MAX_DISCORD_MSG = 1950

const FREEZE_RAW = (process.env.FREEZE_AT ?? '').replace(/#.*$/, '').trim()
const FREEZE_REL = FREEZE_RAW.match(/^(?:(\d+)\s*d)?\s*(?:(\d+)\s*h)?\s*(?:(\d+)\s*m)?\s*before\s*ends?$/i)
const FREEZE_BEFORE_END_MS = FREEZE_REL && (FREEZE_REL[1] || FREEZE_REL[2] || FREEZE_REL[3])
  ? (Number(FREEZE_REL[1] || 0) * 86400000 + Number(FREEZE_REL[2] || 0) * 3600000 + Number(FREEZE_REL[3] || 0) * 60000)
  : 0
const FREEZE_AT = FREEZE_BEFORE_END_MS ? 0 : (Date.parse(FREEZE_RAW) || 0)

const BLOOD = {
  1: { title: 'FIRST BLOOD', emoji: '🩸', color: 0xed1c24 },
  2: { title: 'SECOND BLOOD', emoji: '🥈', color: 0xc0c0c0 },
  3: { title: 'THIRD BLOOD', emoji: '🥉', color: 0xcd7f32 },
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms))

function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}

function loadState() {
  try {
    if (!fs.existsSync(STATE_PATH)) return { seen: new Set(), closed: new Set() }
    const raw = JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'))
    return {
      seen: new Set(Array.isArray(raw?.seen) ? raw.seen : []),
      closed: new Set(Array.isArray(raw?.closed) ? raw.closed : []),
    }
  } catch (err) {
    console.warn('[blood] failed to load state file, starting fresh:', err.message)
    return { seen: new Set(), closed: new Set() }
  }
}

function saveState(seen, closed) {
  try {
    fs.mkdirSync(path.dirname(STATE_PATH), { recursive: true })
    const tmpPath = `${STATE_PATH}.tmp`
    fs.writeFileSync(tmpPath, JSON.stringify({ seen: [...seen], closed: [...closed] }, null, 2))
    fs.renameSync(tmpPath, STATE_PATH)
  } catch (err) {
    console.warn('[blood] failed to persist state:', err.message)
  }
}

function buildSubmissionMessage(challName, solves, frozen) {
  const frozenNote = frozen ? ' *(freeze aktif, nama disembunyikan)*' : ''
  const header = `📋 **${frozen ? '{something}' : challName}** sudah punya 3 solver${frozenNote}. Total ${solves.length} solve.\n`
  const footer = '\n\n*(tambahkan validasi submission di sini bila perlu)*'
  const lines = []
  let used = header.length + footer.length

  for (let i = 0; i < solves.length; i++) {
    const s = solves[i]
    const who = frozen ? '{someone}' : s.name
    const ts = Math.floor(new Date(s.date).getTime() / 1000)
    const timePart = Number.isFinite(ts) ? `<t:${ts}:R>` : 'unknown time'
    const line = `  ${i + 1}. ${who} — ${timePart}`
    const remaining = solves.length - i
    const extraNote = `\n  ... dan ${remaining} solver lainnya`
    if (used + line.length + 1 + extraNote.length > MAX_DISCORD_MSG) {
      lines.push(`  ... dan ${remaining} solver lainnya`)
      break
    }
    lines.push(line)
    used += line.length + 1
  }

  return `${header}${lines.join('\n')}${footer}`
}

function startBloodAnnouncer(client, { baseUrl, apiToken = null, channelId, platform = null }) {
  const { seen, closed } = loadState()
  let platformClient = null
  let polling = false
  let endedLogged = false
  let noEndWarned = false

  async function pollOnce() {
    if (polling) return
    polling = true
    try {
      if (!platformClient) {
        platformClient = await resolvePlatformClient({ baseUrl, apiToken, platform })
      }

      // CTF already ended (end time comes from the platform config) -> skip announcing.
      // Polling keeps running, so if the organizer extends the end time it resumes by itself.
      const endTime = (await platformClient.getEndTime?.()) ?? null
      if (endTime && Date.now() >= endTime) {
        if (!endedLogged) console.log('[blood] CTF has ended (end time from platform config), announcing skipped')
        endedLogged = true
        return
      }
      endedLogged = false

      // relative freeze needs the end time from the platform
      if (FREEZE_BEFORE_END_MS && !endTime && !noEndWarned) {
        console.warn('[blood] FREEZE_AT is relative to the end time, but this platform gave no end time, freeze will not apply')
        noEndWarned = true
      }
      const freezeAt = FREEZE_AT || (FREEZE_BEFORE_END_MS && endTime ? endTime - FREEZE_BEFORE_END_MS : 0)

      const frozen =
        (await platformClient.getFreezeTime()) != null ||
        (freezeAt > 0 && Date.now() >= freezeAt)

      const ch = await client.channels.fetch(channelId).catch(() => null)
      if (!ch) {
        console.warn(`[blood] blood channel ${channelId} not found or inaccessible`)
        return
      }

      const challs = await platformClient.getChallenges()

      for (const chall of challs) {
        let solves
        try {
          solves = await platformClient.getSolves(chall.id)
        } catch (err) {
          console.error(`[blood] failed to fetch solves for ${chall.name} (${chall.id}):`, err.message)
          continue
        }
        if (!solves.length && !closed.has(chall.id)) continue

        // blood 1-3
        let order = 0
        for (const solve of solves) {
          order += 1
          if (order > 3) break

          const key = `${chall.id}:${solve.account_id}`
          if (seen.has(key)) continue

          const who = frozen ? '{someone}' : solve.name
          const what = frozen ? '{something}' : chall.name

          try {
            if (frozen) {
              await ch.send(
                `${BLOOD[order].emoji} {someone} has solved {something} for the ${ordinal(order)} place in top 3`,
              )
            } else {
              const embed = new EmbedBuilder()
                .setTitle(`${BLOOD[order].emoji} ${BLOOD[order].title}`)
                .setColor(BLOOD[order].color)
                .setDescription(
                  `**${who}** has solved **${what}** for the ${ordinal(order)} place!`,
                )
                .setTimestamp(new Date())
              await ch.send({ embeds: [embed] })
            }
            seen.add(key)
            saveState(seen, closed)
            console.log(`[blood] ${order}: ${frozen ? '{someone}' : who} solved ${what}`)
          } catch (err) {
            console.error('[blood] announce failed:', err.message)
          }
        }

        if (solves.length >= 3 && !closed.has(chall.id)) {
          const subId = process.env.SUBMISSION_CHANNEL_ID
          if (!subId) {
            closed.add(chall.id)
            saveState(seen, closed)
          } else {
            try {
              const sub = await client.channels.fetch(subId).catch(() => null)
              if (sub) {
                await sub.send(buildSubmissionMessage(chall.name, solves, frozen))
                closed.add(chall.id)
                saveState(seen, closed)
              } else {
                console.warn(`[submission] channel ${subId} not found or inaccessible`)
              }
            } catch (err) {
              console.error('[submission] failed to send:', err.message)
            }
          }
        }

        await sleep(CATCHUP_MS)
      }
    } finally {
      polling = false
    }
  }

  console.log(`[blood] announcer start, target ${baseUrl}, poll tiap ${POLL_MS / 1000}s`)
  console.log(
    '[blood] freeze:',
    FREEZE_BEFORE_END_MS ? `${FREEZE_RAW} (calculated from the platform end time)`
      : FREEZE_AT ? new Date(FREEZE_AT).toString()
      : 'not set',
  )
  pollOnce().catch(err => console.error('[blood] poll error:', err.message))
  return setInterval(
    () => pollOnce().catch(err => console.error('[blood] poll error:', err.message)),
    POLL_MS,
  )
}

module.exports = { startBloodAnnouncer }