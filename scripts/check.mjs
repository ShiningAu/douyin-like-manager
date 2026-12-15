import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
process.chdir(import.meta.dirname);process.chdir('../extension')
const read=f=>fs.readFileSync(f,'utf8')
const m=JSON.parse(read('manifest.json'))
const files=['manifest.json','selectors.js','automation.js','content.js','popup.html','icon16.png','icon32.png','icon48.png','icon128.png']
assert.deepEqual(fs.readdirSync('.').sort(),files.sort())
assert.deepEqual(Object.keys(m).sort(),['manifest_version','name','version','description','content_scripts','icons','action'].sort())
assert.equal(m.manifest_version,3)
assert.ok(m.name.length<=75&&m.description.length<=132)
assert.match(m.version,/^(0|[1-9]\d*)(\.(0|[1-9]\d*)){0,3}$/)
assert.ok(m.version.split('.').every(n=>Number(n)<=65535))
assert.ok(!m.background)
assert.deepEqual(m.action,{default_title:m.name,default_popup:'popup.html'})
assert.deepEqual(m.content_scripts,[{matches:['https://www.douyin.com/*'],js:['selectors.js','automation.js','content.js'],run_at:'document_idle'}])
for(const f of files){
 assert.ok(fs.lstatSync(f).isFile())
 if(f.endsWith('.png')){
  const b=fs.readFileSync(f), size=Number(f.match(/\d+/)[0])
  assert.equal(m.icons[size],f)
  assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
  assert.equal(b.readUInt32BE(16),size)
  assert.equal(b.readUInt32BE(20),size)
  continue
 }
 if(f.endsWith('.js'))execFileSync(process.execPath,['--check',f])
 const source=read(f)
 assert.doesNotMatch(source,/\.reload\s*\(|\blocation\s*(?:=|\.href\s*=[^=]|\.assign\(|\.replace\()|chrome\.tabs|http-equiv=.refresh/i,f)
 assert.doesNotMatch(source,/\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB|eval|importScripts|RTCPeerConnection)\b|document\.cookie|chrome\.(cookies|storage|history)|new\s+Function|<script\b|@import|Authorization\s*:/i,f)
 for(const x of source.matchAll(/https?:\/\/[^\s"'<>]+/g))assert.ok(['https://www.douyin.com/*','https://www.douyin.com/user/self?showTab=like','https://www.douyin.com'].includes(x[0]),f)
}
const img=read('content.js').match(/data:image\/png;base64,([a-zA-Z0-9+/=]+)/)
assert.ok(img)
assert.deepEqual(Buffer.from(img[1],'base64'),fs.readFileSync('icon48.png'))
console.log('PASS candidate checks',m.version,files.length,'files. Heuristics only, not a store certification.')
