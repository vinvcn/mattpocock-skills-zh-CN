import { readFileSync } from 'node:fs'

const packageUrl = new URL('../package.json', import.meta.url)
const pluginUrl = new URL('../../.claude-plugin/plugin.json', import.meta.url)
const marketplaceUrl = new URL('../../.claude-plugin/marketplace.json', import.meta.url)

/**
 * Read and parse a JSON file, reporting failures as a bare message.
 *
 * @param {URL} url - File to read.
 * @returns {{ version?: string, plugins?: Array<{ version?: string }> }} Parsed JSON object.
 */
function readJson(url) {
  try {
    return JSON.parse(readFileSync(url, 'utf8'))
  } catch (error) {
    console.error(`cannot read ${url.pathname}: ${error.message}`)
    process.exit(1)
  }
}

const packageJson = readJson(packageUrl)
const pluginJson = readJson(pluginUrl)
const marketplaceJson = readJson(marketplaceUrl)

// The marketplace entry declares the plugin's version too: version-comparing
// marketplace clients read it there, so it has to move with the other two.
const versionSources = [
  ['.claude-plugin/plugin.json', pluginJson.version],
  ['.claude-plugin/marketplace.json', marketplaceJson.plugins?.[0]?.version]
]

let mismatched = false

for (const [file, version] of versionSources) {
  if (packageJson.version !== version) {
    mismatched = true
    console.error(`version mismatch: ${packageJson.version} != ${version} (${file})`)
  }
}

if (mismatched) {
  process.exitCode = 1
} else {
  console.log('ok')
}
