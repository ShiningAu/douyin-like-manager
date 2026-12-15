(()=>{
const host=document.createElement('div'), root=host.attachShadow({mode:'closed'})
document.documentElement.append(host)
root.innerHTML=`<style>
:host{all:initial;position:fixed;right:clamp(18px,12vw,180px);top:12vh;z-index:2147483646;font:14px/1.55 "Microsoft YaHei",sans-serif;color:#eaf1fc;background:#151d2b;border:1px solid #38435a;border-radius:16px;box-shadow:0 14px 52px #03071166;width:min(332px,94vw);overflow:hidden;color-scheme:dark}
header,label,nav{display:flex;align-items:center;justify-content:space-between;gap:6px}
header{padding:12px 10px;font-size:13px;cursor:move;touch-action:none;font-weight:bold;background:#202b3e;letter-spacing:0}
main{max-height:calc(83vh - 65px);overflow:auto;padding:14px}
#guide button{display:block;margin-top:6px;width:100%}main:has(#guide:not([hidden])) footer{display:none}button,input,select{font:inherit;color:inherit;border:none;border-radius:8px;background:#303d53;padding:7px;min-width:0}
button{cursor:pointer;flex:1}button:hover{filter:brightness(1.22)}button:disabled{opacity:.45;cursor:default}
header button{flex:none;padding:2px 9px}
#start{background:#38d889;color:#062d1d;font-weight:bold;padding:10px}#pause{background:#ffcd55;color:#392800}#pause[data-continue=true]{background:#38d889;color:#062d1d}#stop{background:#cf324a;color:white}nav button{font-weight:600;white-space:nowrap}
nav{margin-top:8px}label{margin:6px 0;color:#bdcbe2}input{width:88px}
article{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;font-size:12px;color:#9db0cb;margin:12px 0}
b{display:block;color:#fff;font:600 19px/1.6 Consolas,monospace}
summary{cursor:pointer;color:#b5caff}details{border-block:1px solid #354258;padding:8px 0}
section{height:min(34vh,252px);overscroll-behavior:contain;overflow:auto;font-size:12px;color:#abbad2;margin-top:12px;overflow-wrap:anywhere}
.run{color:#89bcff}.ok{color:#59dfb6}.pause{color:#ffd577}.warn{color:#ffa875}.err{color:#ff8799}
#help{border-radius:50%;width:26px;height:26px;padding:0;color:#7eead6;border:1px solid #66bfb4;font:bold 17px Georgia;margin-left:auto}
#guide{line-height:1.7;background:#222f43;padding:12px;border-radius:10px;margin-bottom:10px;font-size:13px}
#who{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:3px 14px;padding:10px 12px;margin-bottom:10px;border:1px solid #46688b;border-radius:10px;background:#203049;color:#bcd1ea;font-size:12px;overflow-wrap:anywhere}#nickname{font-size:16px;color:white}#accountId{font:600 14px/1.5 Consolas,monospace;color:#82e8d7}
#scope button[aria-pressed=true]{color:#67efd4;background:#163e43;outline:1px solid #3fb29f}
#scope{margin:10px 1px}
[hidden]{display:none!important}
footer{position:sticky;bottom:-14px;background:#151d2b;padding:4px 0 12px}
</style><header><img width="26" height="26" alt="" style="pointer-events:none" src="data:image/png;base64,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">抖音“喜欢”批量删除工具 <button id="help" title="使用说明" aria-label="使用说明">i</button> <button id="fold">收起</button></header>
<main><div id="guide" hidden><strong>使用说明 · 0.8.0</strong><br><button id="diagnose">检测单条勾选（不取消喜欢）</button><button id="stress">跳过前 50 条检测连选（不取消喜欢）</button><br>
<p>① 手动登录，打开「我的 → 喜欢」。先核对昵称和抖音号。一次只在一个标签页运行。</p>
<p>② 选择指定数量或全部。包含图文和视频。按已加载数量分批取消，默认每批最多 100 条，无需凑满。</p>
<p>③ 正式运行会自动确认每批取消，无法批量恢复。运行时不要切换账号、筛选列表或手动勾选。</p>
<p>④ 暂停后可继续。停止不撤回已发出的请求。列表较少时自动翻页，结果不明时请先核对，勿重复提交。未知弹窗请手动处理，登录或验证后再继续。</p>
<p>⑤ 部分作品仍显示时，符合条件会跳过本批并继续。待核实整批占用目标额度，不计入成功。重新开始前请核对列表。</p>再次点击 ⓘ 关闭。</div><div id="who"><span>当前账号</span><strong id="nickname">识别中</strong><span>抖音号</span><span id="accountId">—</span></div><a id="openLikes" href="https://www.douyin.com/user/self?showTab=like" style="display:block;color:#52dfc3;margin:6px 0" hidden>打开我的喜欢 →</a><strong id="state">待机</strong><div id="overview"><article>${'已取消 运行时长 完成批次'.split(' ').map(x=>'<div>'+x+'<b>0</b></div>').join('')}</article>
<nav id="scope"><button id="limit">指定数量</button><button id="all">全部取消喜欢</button></nav><label hidden>范围<select><option>指定数量</option><option>全部取消喜欢</option></select></label>
${['目标数量','每批上限','批次间隔（秒）','无新增超时（秒）','最大重试次数'].map((x,i)=>(i===1?'<details><summary>更多设置</summary>':'')+'<label>'+x+'<input type="number" min="'+[1,1,0,2,0][i]+'" max="'+[9999999,100,3600,300,5][i]+'" value="'+[1,100,1,15,2][i]+'" required></label>').join('')}</details>
</div><button id="history" style="width:100%;margin-top:10px;color:#accbff">查看日志 ›</button><section hidden aria-live="polite"></section><footer><nav><button id="start">正式运行</button></nav>
<nav><button id="pause">暂停</button><button id="stop">停止</button><button id="reset">重置统计</button></nav></footer>
</main>`
const $=q=>root.querySelector(q), logs=$('section'), inputs=[...root.querySelectorAll('input')], mode=$('select')
let job,timer,verified
function launch(opts){
 job=new LikeJob({...opts,log,render,panel:host})
 timer=setInterval(render,1000)
 job.run().finally(()=>{clearInterval(timer);render()})
}
function identify(){
 const u=LikeDOM.account()
 $('#nickname').textContent=u?u.name:'请手动登录，进入我的 → 喜欢';$('#accountId').textContent=u?.id||'—'
 return u
}
function historyView(open){
 $('#overview').hidden=open;logs.hidden=!open
 $('#history').textContent=open?'‹ 返回控制面板':'查看日志 ›'
 if(open){$('#guide').hidden=true;logs.scrollTop=logs.scrollHeight}
 clamp()
}
function log(msg,c='run'){
 const line=document.createElement('div')
 line.textContent=new Date().toLocaleTimeString('zh-CN',{hour12:false})+'  '+msg
 line.className=c;const stick=logs.scrollHeight-logs.scrollTop-logs.clientHeight<30;logs.append(line);if(logs.childElementCount>100)logs.firstElementChild.remove()
 if(stick)logs.scrollTop=logs.scrollHeight
}
function render(){
 if(job?.active)$('#openLikes').hidden=true
 const j=job||{},sec=Math.floor(j.seconds?.()||0)
 const pad=x=>String(x).padStart(2,'0')
 const vals=[j.done||0,(sec>=3600?Math.floor(sec/3600)+':':'')+pad(Math.floor(sec/60)%60)+':'+pad(sec%60),j.batches||0]
 root.querySelectorAll('b').forEach((b,i)=>b.textContent=vals[i]??0)
 $('#state').textContent=(j.state||'待机')+(j.held?.size?' · 另有 '+j.held.size+' 条待核实':'')+(j.active&&!j.paused&&j.remainingWait!=null?' · '+j.remainingWait+' 秒后复查':'');$('#state').className=j.color||''
 for(const e of [...inputs,mode,$('#stress'),$('#diagnose'),$('#limit'),$('#all'),$('#start'),$('#reset')])e.disabled=!!j.active
 $('#limit').setAttribute('aria-pressed',!mode.selectedIndex)
 $('#all').setAttribute('aria-pressed',!!mode.selectedIndex)
 inputs[0].parentElement.hidden=!!mode.selectedIndex
 $('#start').textContent=mode.selectedIndex?'开始取消全部喜欢':'开始取消喜欢'
 inputs[0].disabled=!!j.active||!!mode.selectedIndex
 $('#pause').disabled=!j.active;$('#pause').textContent=j.paused?'继续':'暂停';$('#pause').dataset.continue=String(!!j.paused);$('#stop').disabled=!j.active
}
function start(diagnostic=false){
 clearTimeout(hintTimer);hintTimer=null
 historyView(false)
 if(job?.active||!inputs.every(x=>x.reportValidity()))return
 let [goal,batch,gap,timeout,retries]=inputs.map(x=>x.valueAsNumber)
 if(mode.selectedIndex)goal=Infinity
 let user
 try{
  const g=LikeDOM.guard()
  user=identify()
  if(g.offline)throw Error('网络已断开，请恢复连接后重试')
  if(g.login)throw Error('请手动登录抖音，再进入我的 → 喜欢')
  if(!user)throw Error('尚未读到昵称或抖音号，请等待个人主页加载完成')
  if(!LikeDOM.ready())throw Error('请打开我的喜欢')
  if(g.risk||g.dialogs.length||g.unknown)throw Error('请先手动处理页面弹窗或验证')
  const v=LikeDOM.read()
  if(v.selected.length||v.total>0)throw Error('已有勾选，请先退出管理再启动')
 }catch(e){$('#state').textContent=e.message;$('#state').className='warn';log(e.message,'warn');return}
 if(diagnostic){
  const stress=diagnostic==='stress'
  log(stress?'跳过前 50 条检测连选，不提交取消操作':'检测单条勾选，不提交取消操作')
  launch({user,dry:true,skip:stress?50:0,goal:stress?100:1,batch:stress?100:1,gap:0,timeout,retries})
  return
 }
 const key=user.name+' · 抖音号 '+user.id
 if(verified!==key){
  if(!confirm('请核对当前账号\n'+key+'\n\n这是要整理的账号吗？'))return
  verified=key
 }
 if(!confirm(key+'\n正式运行将自动确认每批操作。将取消当前账号'+(isFinite(goal)?'最多 '+goal+' 条':'全部')+'喜欢，每批最多 '+batch+' 条（含视频和图文）。难以批量撤销。只在当前页处理，手动刷新将结束任务。确定执行？'))return
 launch({user,dry:false,goal,batch,gap,timeout,retries})
}
mode.onchange=render
for(const [id,fn] of Object.entries({history:()=>historyView(logs.hidden),stress:()=>{if(!job?.active){$('#guide').hidden=true;start('stress')}},diagnose:()=>{if(!job?.active){$('#guide').hidden=true;start(true)}},help:()=>{if(job?.active)return;historyView(false);$('main').hidden=false;$('#fold').textContent='收起';$('#guide').hidden=!$('#guide').hidden;$('main').scrollTop=0;clamp()},limit:()=>{mode.selectedIndex=0;render()},all:()=>{mode.selectedIndex=1;render()},start:()=>start(),pause:()=>job.paused?job.resume():job.pause(),stop:()=>job?.stop(),reset:()=>{job=null;logs.replaceChildren();render()},fold:()=>{$('main').hidden=!$('main').hidden;$('#fold').textContent=$('main').hidden?'展开':'收起';clamp()}}))
 $('#'+id).onclick=e=>{if(e.isTrusted)fn()}
const bar=$('header')
function clamp(x=host.offsetLeft,y=host.offsetTop){
 if(!innerWidth||!innerHeight)return
 host.style.left=Math.max(0,Math.min(x,innerWidth-host.offsetWidth))+'px'
 host.style.top=Math.max(0,Math.min(y,innerHeight-host.offsetHeight))+'px'
}
bar.onpointerdown=e=>{
 if(e.target!==bar)return
 const x=e.clientX-host.offsetLeft,y=e.clientY-host.offsetTop
 bar.setPointerCapture(e.pointerId);bar.onpointermove=f=>clamp(f.clientX-x,f.clientY-y)
 bar.onlostpointercapture=()=>bar.onpointermove=null
}
addEventListener('resize',()=>clamp())
addEventListener('pagehide',()=>job?.stop())
function refreshHint(){
 if(location.pathname!=='/user/self'||job?.active)return
 const active=LikeDOM.ready()
 $('#openLikes').hidden=active
 if(job)return
 const g=LikeDOM.guard()
 const u=LikeDOM.account()
 const hint=g.offline?'网络已断开，请检查连接':g.login?'请手动登录，登录后再开始':g.risk?'请先手动完成验证或检查平台限制':!u?'等待读取个人主页信息':!active?'请切换至喜欢列表':'已就绪 · 请选择范围'
 if($('#state').textContent!==hint)$('#state').textContent=hint
 $('#nickname').textContent=u?u.name:'尚未识别账号';$('#accountId').textContent=u?.id||'—'
 $('#state').className=active&&u&&!g.login&&!g.offline&&!g.risk?'ok':'warn'
}
function route(){
 if(job?.active&&location.href!==job.url)job.stop()
 host.style.display=location.pathname==='/user/self'?'block':'none'
}
window.navigation?.addEventListener('currententrychange',route)
addEventListener('popstate',route);route();render()
let hintTimer
function queueHint(){
 if(!hintTimer&&!job?.active&&location.pathname==='/user/self')hintTimer=setTimeout(()=>{hintTimer=null;refreshHint()},900)
}
new MutationObserver(queueHint).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-selected']})
for(const event of ['online','offline','pageshow'])addEventListener(event,queueHint)
queueHint()
})()


