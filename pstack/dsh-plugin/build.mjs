import { cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { parse } from 'yaml'
import { commandMapper, prefix } from './commands.mjs'

const source = join(import.meta.dirname, '..')
const dist = join(import.meta.dirname, 'dist')
const directories = readdirSync(join(source, 'skills'), { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => entry.name).sort()
if (!directories.length || directories.some(dir => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(dir))) {
  throw new Error('pstack 技能目录为空或名称非法')
}
const rewrite = commandMapper(directories)
const catalog = []
rmSync(dist, { recursive: true, force: true })
for (const folder of ['skills', 'agents', 'docs']) {
  cpSync(join(source, folder), join(dist, folder), {
    recursive: true,
    filter: path => !['node_modules', 'test', '.DS_Store'].includes(basename(path)) &&
      !path.endsWith('.log') && !path.endsWith('.test.ts'),
  })
}

for (const relative of readdirSync(dist, { recursive: true })) {
  if (!relative.endsWith('.md')) continue
  const file = join(dist, relative)
  // 这几份说明位于源码树的其他目录。安装后用包的 README 和中文版的 Benny 文档。
  const text = rewrite(readFileSync(file, 'utf8'))
    .replaceAll('](../../README.md)', '](../../../README.md)')
    .replaceAll('](../../dsh-plugin/README.md)', '](../../../README.md)')
    .replaceAll('](../../automations/benny/', '](https://github.com/vinvcn/mattpocock-skills-zh-CN/blob/main/pstack/automations/benny/')
  writeFileSync(file, text)
}

for (const directory of directories) {
  const file = join(dist, 'skills', directory, 'SKILL.md')
  const text = readFileSync(file, 'utf8')
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text)
  if (!match) throw new Error(file + ' 缺少 frontmatter')
  const data = parse(match[1])
  if (data.name !== directory || !data.description?.trim()) {
    throw new Error(file + ' 的 name 或 description 无效')
  }
  const name = prefix + directory
  const header = match[0].replace(/^name: .+$/m, 'name: ' + name)
  if (header === match[0]) throw new Error(file + ' 命令名改写失败')
  const note = '\n> 当前环境是 DeepSeek Harness（dsh）。先阅读 [dsh 适配说明](../../docs/harness/dsh.md)，再按当前环境支持的能力执行本技能。\n'
  writeFileSync(file, header + note + text.slice(match[0].length))
  catalog.push({
    directory, name, description: data.description,
    invocation: {
      modelInvocable: data['disable-model-invocation'] !== true,
      userInvocable: data['user-invocable'] !== false,
    },
  })
}
writeFileSync(join(dist, 'catalog.json'), JSON.stringify(catalog, null, 2) + '\n')
console.log('已打包 ' + catalog.length + ' 个 pstack 技能')
