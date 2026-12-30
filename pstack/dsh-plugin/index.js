import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import catalog from './dist/catalog.json' with { type: 'json' }

export const name = 'pstack-zh'
export const inject = ['skills']

const root = fileURLToPath(new URL('./dist/skills/', import.meta.url))

export function createProvider() {
  const candidates = catalog.map(({ directory, ...metadata }) => {
    const locator = join(root, directory)
    return {
      ...metadata, locator, path: join(locator, 'SKILL.md'),
      provider: name, source: 'bundled', rank: 600,
    }
  })
  return {
    name,
    async list() {
      return candidates
    },
    async get(candidate) {
      const entry = candidates.find(item => item.name === candidate.name)
      if (!entry) return
      const { locator, rank, ...metadata } = entry
      const raw = await readFile(entry.path, 'utf8')
      const content = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
      return { ...metadata, content, resourceBase: { kind: 'directory', path: locator } }
    },
  }
}

export function apply(ctx) {
  ctx.skills.registerProvider(createProvider)
}
