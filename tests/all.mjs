import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
process.chdir(import.meta.dirname)
const line=fs.readFileSync('suite.js','utf8').split('\n').find(l=>l.startsWith('for(let args of'))
const cases=[...line.matchAll(/\['(\w+)',\d+/g)].map(m=>m[1])
if(new Set(cases).size!==77)throw Error('Review test list')
const result=new Map()
for(let i=0;i<cases.length;i+=3){
 const group=cases.slice(i,i+3).join(',')
 const child=spawnSync(process.execPath,['run.mjs','--group='+group],{encoding:'utf8',timeout:90000})
 console.log(group,child.status)
 if(child.status!==0){console.error(child.stdout,child.stderr);process.exitCode=1}
 for(const m of child.stdout.matchAll(/^(PASS|FAIL) (\w+).*$/gm)){
  if(!result.get(m[2])?.startsWith('FAIL'))result.set(m[2],m[0])
 }
 fs.writeFileSync('../logs/regression.txt',[...result.values()].join('\n')+'\n')
}
console.log(result.size,'unique results')
if(result.size!==79)process.exitCode=1
