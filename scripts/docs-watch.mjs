#!/usr/bin/env node
/**
 * Official Docs Watch Script
 *
 * src/data/ 配下の全 TypeScript ファイルから参照している公式ドキュメント URL と
 * 影響ファイルを抽出し、リンク切れ・見出し/本文ハッシュ変化を検知します。
 *
 * Usage:
 *   node scripts/docs-watch.mjs --dry-run
 *   node scripts/docs-watch.mjs --check --report-md docs-watch-report.md
 *   node scripts/docs-watch.mjs --update-snapshot
 */

import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const ROOT = process.cwd()
const DATA_DIR = path.join(ROOT, 'src', 'data')
const SNAPSHOT_PATH = path.join(ROOT, 'scripts', 'docs-snapshot.json')

const args = new Set(process.argv.slice(2))
const reportMdIdx = process.argv.indexOf('--report-md')
const reportMdPath = reportMdIdx !== -1 ? process.argv[reportMdIdx + 1] : null
const dryRun = args.has('--dry-run')
const updateSnapshot = args.has('--update-snapshot')

function walkTsFiles(dir) {
  const files = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === '__tests__') continue
      files.push(...walkTsFiles(full))
    } else if (entry.isFile() && entry.name.endsWith('.ts')) {
      files.push(full)
    }
  }
  return files
}

function collectUrls() {
  const urlToFiles = new Map()
  const urlRegex = /url:\s*'((?:https:\/\/)[^']+)'/g

  for (const file of walkTsFiles(DATA_DIR)) {
    const rel = path.relative(ROOT, file)
    const content = fs.readFileSync(file, 'utf8')
    let match
    while ((match = urlRegex.exec(content)) !== null) {
      const url = match[1]
      const set = urlToFiles.get(url) ?? new Set()
      set.add(rel)
      urlToFiles.set(url, set)
    }
  }
  return Array.from(urlToFiles.entries())
    .map(([url, files]) => ({ url, files: Array.from(files).sort() }))
    .sort((a, b) => a.url.localeCompare(b.url))
}

function normalizeHtmlToText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractHeadings(html) {
  const headings = []
  const hRegex = /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi
  let m
  while ((m = hRegex.exec(html)) !== null) {
    const text = m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
    if (text) headings.push(text)
  }
  return headings.slice(0, 40)
}

async function fetchDocState(url) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': 'AgenticPlaybook-DocsWatch/2.0' },
    })
    const html = await res.text()
    const normalized = normalizeHtmlToText(html)
    const hash = crypto.createHash('sha256').update(normalized).digest('hex').slice(0, 16)
    const headings = extractHeadings(html)
    return {
      status: res.status,
      finalUrl: res.url,
      hash,
      headings,
      ok: res.ok,
    }
  } catch (err) {
    return {
      status: 0,
      finalUrl: url,
      hash: '',
      headings: [],
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    }
  } finally {
    clearTimeout(timer)
  }
}

async function main() {
  const targets = collectUrls()
  console.log(`Found ${targets.length} unique official documentation URLs in src/data/.`)

  if (dryRun) {
    for (const item of targets) {
      console.log(`- ${item.url}  (${item.files.join(', ')})`)
    }
    return
  }

  const prevSnapshot = fs.existsSync(SNAPSHOT_PATH)
    ? JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8'))
    : {}

  const nextSnapshot = {}
  const changes = []
  const errors = []

  for (const item of targets) {
    const state = await fetchDocState(item.url)
    nextSnapshot[item.url] = {
      status: state.status,
      finalUrl: state.finalUrl,
      hash: state.hash,
      headings: state.headings,
      checkedAt: new Date().toISOString().slice(0, 10),
    }

    if (!state.ok) {
      errors.push({ ...item, state })
      continue
    }

    const prev = prevSnapshot[item.url]
    if (prev && prev.hash && prev.hash !== state.hash) {
      const addedHeadings = state.headings.filter((h) => !(prev.headings ?? []).includes(h))
      const removedHeadings = (prev.headings ?? []).filter((h) => !state.headings.includes(h))
      changes.push({ ...item, prevHash: prev.hash, nextHash: state.hash, addedHeadings, removedHeadings })
    }
  }

  if (updateSnapshot) {
    fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(nextSnapshot, null, 2) + '\n', 'utf8')
    console.log(`Updated snapshot: ${path.relative(ROOT, SNAPSHOT_PATH)}`)
  }

  const lines = [
    `# Official Docs Watch Report (${new Date().toISOString().slice(0, 10)})`,
    '',
    `- Checked URLs: **${targets.length}**`,
    `- Errors / Broken links: **${errors.length}**`,
    `- Content changes detected: **${changes.length}**`,
    '',
  ]

  if (errors.length > 0) {
    lines.push('## Broken / Unreachable URLs')
    for (const e of errors) {
      lines.push(`- ${e.url} (HTTP ${e.state.status} ${e.state.error ?? ''})`)
      lines.push(`  - Affected files: ${e.files.map((f) => `\`${f}\``).join(', ')}`)
    }
    lines.push('')
  }

  if (changes.length > 0) {
    lines.push('## Updated Documentation Pages')
    for (const c of changes) {
      lines.push(`- ${c.url} (\`${c.prevHash}\` -> \`${c.nextHash}\`)`)
      lines.push(`  - Affected files: ${c.files.map((f) => `\`${f}\``).join(', ')}`)
      if (c.addedHeadings.length) lines.push(`  - Added headings: ${c.addedHeadings.slice(0, 5).join(' / ')}`)
      if (c.removedHeadings.length) lines.push(`  - Removed headings: ${c.removedHeadings.slice(0, 5).join(' / ')}`)
    }
    lines.push('')
  }

  const report = lines.join('\n')
  console.log(report)

  if (reportMdPath) {
    fs.writeFileSync(path.resolve(ROOT, reportMdPath), report, 'utf8')
  }

  if (errors.length > 0 || changes.length > 0) {
    process.exitCode = 2
  }
}

main()
