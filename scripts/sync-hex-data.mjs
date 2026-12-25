import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SITE_DIR = path.resolve(__dirname, '..')
const UPDATES_DIR = path.join(SITE_DIR, 'updates')
const SNAPSHOT_PATH = path.join(UPDATES_DIR, 'hex-snapshot.json')
const DATA_LATEST_PATH = path.join(UPDATES_DIR, 'data-latest.json')

const UPSTREAM_RAW = 'https://raw.githubusercontent.com/czgreat/aramhex-data/main'
const SITE_BASE = 'https://lyz0613.cc.cd'
const REPO_SLUG = '781076764/781076764.github.io@main'
const VALID_SPELLS = new Set(['1', '4', '6', '7', '13', '14', '21', '32'])
const FORCE = process.argv.includes('--force')

const REL_FILES = [
  'heroes.json',
  'augments.json',
  'hero_augments.json',
  'hero_spells.json',
  'core_builds.json',
  'hero_item_holdings.json',
  'item_metadata.json',
  'bands/casual/heroes.json',
  'bands/casual/hero_augments.json',
  'bands/casual/hero_spells.json',
  'bands/mid/heroes.json',
  'bands/mid/hero_augments.json',
  'bands/mid/hero_spells.json',
  'bands/high/heroes.json',
  'bands/high/hero_augments.json',
  'bands/high/hero_spells.json',
]

function sha256Hex(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex').toLowerCase()
}

async function fetchBuffer(url) {
  const res = await fetch(url, { cache: 'no-store' })
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
  const ab = await res.arrayBuffer()
  return Buffer.from(ab)
}

async function main() {
  fs.mkdirSync(UPDATES_DIR, { recursive: true })
  const latestBuf = await fetchBuffer(`${UPSTREAM_RAW}/latest.json?t=${Date.now()}`)
  const latest = JSON.parse(latestBuf.toString('utf8'))

  if (!FORCE && fs.existsSync(DATA_LATEST_PATH) && fs.existsSync(SNAPSHOT_PATH)) {
    const existing = JSON.parse(fs.readFileSync(DATA_LATEST_PATH, 'utf8'))
    if (Number(existing.seq) >= Number(latest.seq) && String(existing.patch) === String(latest.patch)) {
      console.log(`Already up to date: patch=${existing.patch} seq=${existing.seq}`)
      return
    }
  }

  console.log(`Syncing aramhex-data patch=${latest.patch} seq=${latest.seq} path=${latest.path}...`)
  const docs = {}
  for (const rel of REL_FILES) {
    const url = `${UPSTREAM_RAW}/${latest.path}/${rel}`
    const buf = await fetchBuffer(url)
    const expected = latest.files?.[rel]?.sha256?.toLowerCase()
    const actual = sha256Hex(buf)
    if (expected && actual !== expected) {
      throw new Error(`SHA-256 mismatch for ${rel}: expected=${expected} actual=${actual}`)
    }
    docs[rel] = JSON.parse(buf.toString('utf8'))
    console.log(`  OK ${rel} (${buf.length} bytes)`)
  }

  const heroesRaw = docs['heroes.json']
  const augmentsRaw = docs['augments.json']
  const coreBuilds = docs['core_builds.json']
  const itemHoldings = docs['hero_item_holdings.json'] || {}
  const itemMeta = docs['item_metadata.json']

  const heroes = {}
  for (const [id, h] of Object.entries(heroesRaw).sort((a, b) => a[0].localeCompare(b[0]))) {
    heroes[id] = [h.title, h.name]
  }

  const augments = {}
  for (const [id, a] of Object.entries(augmentsRaw).sort((a, b) => a[0].localeCompare(b[0]))) {
    augments[id] = [a.name, a.rarity]
  }

  function buildBand(prefix) {
    const hMap = docs[prefix ? `${prefix}/heroes.json` : 'heroes.json']
    const aMap = docs[prefix ? `${prefix}/hero_augments.json` : 'hero_augments.json']
    const sMap = docs[prefix ? `${prefix}/hero_spells.json` : 'hero_spells.json']
    const band = {}
    for (const id of Object.keys(hMap).sort((a, b) => a.localeCompare(b))) {
      const h = hMap[id]
      const augList = []
      const hAugs = aMap[id] || {}
      for (const [aid, stat] of Object.entries(hAugs).sort((a, b) => Number(a[0]) - Number(b[0]))) {
        if (stat && stat.games > 0 && augments[aid]) {
          augList.push(`${aid}:${stat.wins}:${stat.games}`)
        }
      }
      const spellList = []
      const hSpells = sMap[id] || {}
      for (const [combo, stat] of Object.entries(hSpells)) {
        if (!stat || stat.games <= 0) continue
        if (!combo.split('+').every((p) => VALID_SPELLS.has(p))) continue
        spellList.push({ combo, wins: stat.wins, games: stat.games })
      }
      spellList.sort((a, b) => b.games - a.games || b.wins - a.wins)
      const topSpells = spellList.slice(0, 3).map((x) => `${x.combo}:${x.wins}:${x.games}`)
      band[id] = {
        games: h.games,
        wins: h.wins,
        rank: h.rank,
        aug: augList.join(','),
        spells: topSpells.join(','),
      }
    }
    return band
  }

  const bands = [
    buildBand(''),
    buildBand('bands/casual'),
    buildBand('bands/mid'),
    buildBand('bands/high'),
  ]

  const builds = {}
  for (const [id, list] of Object.entries(coreBuilds).sort((a, b) => a[0].localeCompare(b[0]))) {
    const valid = (list || []).filter((b) => b && Array.isArray(b.items) && b.items.length > 0 && b.games > 0)
    valid.sort((a, b) => (b.wins / b.games) - (a.wins / a.games) || b.games - a.games)
    builds[id] = valid.slice(0, 3).map((b) => ({
      items: b.items.map((iid) => (itemMeta[iid]?.name ? itemMeta[iid].name : String(iid))),
      itemIds: b.items.map((iid) => String(iid)),
      ordered: Boolean(b.ordered),
      games: b.games,
      wins: b.wins,
    }))
  }

  const tier2BootIds = (itemMeta['1001']?.into || [])
    .map((id) => String(id))
    .filter((id) => itemMeta[id] && Number(itemMeta[id].total) > 0)

  const boots = {}
  for (const [id, holdings] of Object.entries(itemHoldings).sort((a, b) => a[0].localeCompare(b[0]))) {
    const allValid = []
    for (const bid of tier2BootIds) {
      const stat = holdings?.[bid]
      if (stat && stat.games > 0) {
        allValid.push({
          id: bid,
          name: itemMeta[bid].name || bid,
          games: stat.games,
          wins: stat.wins,
          lowSample: Boolean(stat.low_sample),
        })
      }
    }
    const reliable = allValid.filter((x) => !x.lowSample && x.games >= 1000)
    const pool = reliable.length >= 3 ? reliable : allValid
    pool.sort((a, b) => (b.wins / b.games) - (a.wins / a.games) || b.games - a.games)
    if (pool.length > 0) {
      boots[id] = pool.slice(0, 3).map(({ id: bid, name, games, wins }) => ({ id: bid, name, games, wins }))
    }
  }

  const snapshot = {
    patch: String(latest.patch),
    date: String(latest.snapshot_at).slice(0, 10),
    seq: Number(latest.seq),
    min: 3000,
    matches: Number(latest.matches),
    corePatch: String(latest.patch),
    source: 'https://github.com/czgreat/aramhex-data',
    license: 'CC BY-NC 4.0',
    credit: 'czgreat / AramHex · 星轨助手摘录、重新编排和评级',
    heroes,
    augments,
    bands,
    builds,
    boots,
  }

  for (const band of bands) {
    for (const [hid, entry] of Object.entries(band)) {
      if (!heroes[hid]) throw new Error(`Missing hero metadata: ${hid}`)
      if (entry.aug) {
        for (const row of entry.aug.split(',')) {
          const aid = row.split(':')[0]
          if (!augments[aid]) throw new Error(`Missing augment metadata: ${aid}`)
        }
      }
    }
  }

  const snapshotBuf = Buffer.from(JSON.stringify(snapshot), 'utf8')
  const sha256 = sha256Hex(snapshotBuf)
  fs.writeFileSync(SNAPSHOT_PATH, snapshotBuf)

  const dataLatest = {
    schema: 1,
    seq: snapshot.seq,
    patch: snapshot.patch,
    corePatch: snapshot.corePatch,
    date: snapshot.date,
    matches: snapshot.matches,
    url: `${SITE_BASE}/updates/hex-snapshot.json`,
    mirrors: [
      `https://fastly.jsdelivr.net/gh/${REPO_SLUG}/updates/hex-snapshot.json`,
      `https://testingcf.jsdelivr.net/gh/${REPO_SLUG}/updates/hex-snapshot.json`,
      `https://cdn.jsdelivr.net/gh/${REPO_SLUG}/updates/hex-snapshot.json`,
      'https://781076764.github.io/updates/hex-snapshot.json',
    ],
    size: snapshotBuf.length,
    sha256,
  }
  fs.writeFileSync(DATA_LATEST_PATH, JSON.stringify(dataLatest, null, 2) + '\n', 'utf8')
  console.log(`Synced patch=${snapshot.patch} seq=${snapshot.seq} size=${snapshotBuf.length} sha256=${sha256}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
