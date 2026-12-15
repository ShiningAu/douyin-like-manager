import http from 'node:http'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import path from 'node:path'
process.chdir(import.meta.dirname)
const group=process.argv.find(x=>x.startsWith('--group='))?.slice(8)
if(group&&!/^[a-zA-Z0-9]+(,[a-zA-Z0-9]+)*$/.test(group))throw Error("Invalid group")
fs.mkdirSync('../logs',{recursive:true})
fs.mkdirSync('../.test-profiles',{recursive:true})
const profile=fs.mkdtempSync(path.resolve('../.test-profiles/edge-'))
const quick=process.argv.includes('--quick')
const files={'/extension/content.js':'../extension/content.js','/user/self':'test.html','/user/suite.js':'suite.js','/extension/selectors.js':'../extension/selectors.js','/user/automation.local.js':'../extension/automation.js'}
const server=http.createServer((req,res)=>{
 req.url=req.url.split('?')[0]
 if(req.url==='/user/self')console.log('test page loaded')
 if(req.url==='/progress'){req.on('data',d=>console.log(d.toString()));res.end();return}
 if(req.url==='/result'&&req.method==='POST'){
  req.setEncoding('utf8');let body=''
  req.on('data',d=>{if(body.length<65536)body+=d})
  req.on('end',()=>{
   res.end('ok'); console.log(body)
   fs.writeFileSync('../logs/results.txt',body)
   finish(body.includes('END')&&!body.includes('FAIL')&&body.match(/PASS/g)?.length===(group?group.split(',').length+2:quick?30:79)?0:1)
  })
 }else if(Object.hasOwn(files,req.url)){
  res.setHeader('Content-Type',req.url==='/user/self'?'text/html; charset=utf-8':'text/javascript; charset=utf-8')
  res.end(fs.readFileSync(files[req.url]))
 }else{res.writeHead(404);res.end()}
})
let child
function finish(code){child?.kill();server.close();server.closeAllConnections();process.exitCode=code;clearTimeout(timeout)}
const timeout=setTimeout(()=>{console.error('timeout');finish(1)},210000)
server.listen(0,'127.0.0.1',()=>{
 child=spawn(process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless','--disable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--user-data-dir='+profile,'--no-first-run','--no-default-browser-check','http://127.0.0.1:'+server.address().port+'/user/self'+(group?'?'+group:quick?'?mixed,grow,thirdBatch,lateButton,fadeButton,ignoredClick,stopReady,topup,slowPage,live98,live39,fullSilent,fullStuck,fullMismatch,proxy,live102,pauseUI,smallPages,timeout,partial,exact,stopAtDialog,staleResume,stalePersistent,staleSwitch,tailGrowth,headShift,short':'')],{windowsHide:true,stdio:'ignore'})
 child.on('exit',code=>{console.log('edge exit',code);if(code&&server.listening)finish(1)})
})
