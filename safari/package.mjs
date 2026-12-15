import {execFileSync} from 'node:child_process'
import {existsSync, mkdirSync, readFileSync, readdirSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {platform} from 'node:os'

const root = resolve(import.meta.dirname, '..')
const extension = join(root, 'extension')
execFileSync(process.execPath, [join(root, 'scripts/check.mjs')], {stdio:'inherit'})
const {version} = JSON.parse(readFileSync(join(extension, 'manifest.json'), 'utf8'))
const out = join(root, 'build', 'safari-' + version)
const id = process.env.BUNDLE_ID || 'io.github.shiningau.DouyinLikeManager'
if (!/^[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+){2,}$/.test(id)) throw Error('Invalid BUNDLE_ID')
const args = [extension, '--app-name', 'Douyin Like Manager', '--project-location', out,
  '--bundle-identifier', id, '--swift', '--macos-only', '--copy-resources', '--no-open', '--no-prompt']
if (process.argv.includes('--check')) {
  console.log('Preflight only. No Xcode invocation.', JSON.stringify(args))
  process.exit(0)
}
if (platform() !== 'darwin') throw Error('Requires macOS and Xcode. Use --check for a source check.')
if (existsSync(out) && readdirSync(out).length) throw Error('Output exists. Preserve your work and move it before regenerating: ' + out)
const tool = ['safari-web-extension-packager', 'safari-web-extension-converter'].find(name => {
  try { execFileSync('xcrun', ['--find', name], {stdio:'ignore'}); return true }
  catch { return false }
})
if (!tool) throw Error('Install Xcode and select its developer tools.')
mkdirSync(out, {recursive:true})
execFileSync('xcrun', [tool, ...args], {stdio:'inherit'})
const projects = readdirSync(out, {recursive:true}).filter(p=>p.endsWith('.xcodeproj'))
if (projects.length !== 1) throw Error('Inspect the generated output in ' + out)
const project = join(out, projects[0])
execFileSync('xcodebuild', ['-list', '-project', project], {stdio:'inherit'})
console.log('Open in Xcode:', project)
