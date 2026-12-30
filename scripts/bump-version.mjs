import { readFileSync, writeFileSync } from 'node:fs'
import { isDeepStrictEqual, parseArgs } from 'node:util'

const manifests = [
  ['dsh-plugin/package.json', data => [data]],
  ['.claude-plugin/plugin.json', data => [data]],
  ['.claude-plugin/marketplace.json', data => [data.plugins?.[0]]],
  ['dsh-plugin/package-lock.json', data => [data, data.packages?.['']]]
]

function parseVersion(value) {
  const parts = typeof value === 'string' ? value.split('.') : []
  const valid = part => /^(0|[1-9]\d*)$/.test(part) && Number.isSafeInteger(Number(part))
  if (parts.length !== 3 || !parts.every(valid)) {
    throw new Error(`版本号必须采用 X.Y.Z 格式，收到 ${value}`)
  }
  return parts.map(Number)
}

function nextVersion(current, target) {
  const [major, minor, patch] = parseVersion(current)
  if (target === 'major') target = `${major + 1}.0.0`
  if (target === 'minor') target = `${major}.${minor + 1}.0`
  if (target === 'patch') target = `${major}.${minor}.${patch + 1}`
  const [x, y, z] = parseVersion(target)
  if ((x - major || y - minor || z - patch) <= 0) {
    throw new Error(`目标版本 ${target} 必须高于当前版本 ${current}`)
  }
  return target
}

function planUpdate([file, select], current, next) {
  const url = new URL('../' + file, import.meta.url)
  const before = readFileSync(url, 'utf8')
  const data = JSON.parse(before)
  const entries = select(data)
  for (const entry of entries) {
    if (entry?.version !== current) {
      throw new Error(`${file} 版本不一致，预期 ${current}，实际为 ${entry?.version}`)
    }
    entry.version = next
  }

  // 保留清单原有排版，并核对文本替换只改动了目标字段。
  let remaining = entries.length
  const after = before.replace(/("version"\s*:\s*")([^"]*)"/g, (field, prefix, value) => {
    if (remaining === 0 || value !== current) return field
    remaining--
    return prefix + next + '"'
  })
  if (!isDeepStrictEqual(JSON.parse(after), data)) {
    throw new Error(`无法只更新 ${file} 中的目标版本字段`)
  }
  return { url, before, after }
}

function main() {
  const { values, positionals } = parseArgs({
    options: { 'dry-run': { type: 'boolean' }, help: { type: 'boolean', short: 'h' } },
    allowPositionals: true
  })
  const usage = '用法：node scripts/bump-version.mjs <patch|minor|major|X.Y.Z> [--dry-run]'
  if (values.help) return console.log(usage)
  if (positionals.length !== 1) throw new Error(usage)

  const pkg = new URL('../dsh-plugin/package.json', import.meta.url)
  const current = JSON.parse(readFileSync(pkg, 'utf8')).version
  const next = nextVersion(current, positionals[0])
  const updates = manifests.map(manifest => planUpdate(manifest, current, next))
  if (values['dry-run']) return console.log(`预览 ${current} → ${next}，未写入文件`)

  const written = []
  try {
    for (const update of updates) {
      writeFileSync(update.url, update.after)
      written.push(update)
    }
  } catch (error) {
    for (const { url, before } of written) writeFileSync(url, before)
    throw error
  }
  console.log(`${current} → ${next}`)
}

try {
  main()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
