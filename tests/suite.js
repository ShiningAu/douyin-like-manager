(async()=>{
const $=q=>document.querySelector(q),result=$('#report')
async function test(name,total,goal,batch,expect){
 fetch('/progress',{method:'POST',body:'start '+name})
 const residue=name.startsWith('residue')
 const submitted=new Set()
 let duplicates=false
 let redrawTimers=[],confirmClicks=0,proof=[],earlySelect=false,entrySizes=[],selectedSizes=[],enters=0,pausedReason="",crossings=0,atEnd=false,early=false
 let remaining=total,loaded=Math.min(total,name==='sticky82'?82:name==='near50'?42:name==='stressUI'?155:['topup','slowPage'].includes(name)?24:name==='live98'?98:name==='live39'?39:name==='live102'?102:name==='preload'||name==='smallPages'?50:12),manage=false,sent=0,calls=0,checks=0,ms=0
 const nExpected=()=>Math.min(remaining,batch,goal-sent,100)
 const draw=()=>{
  const box=['residuePress','sticky82'].includes(name)?'<div><span class="semi-checkbox"><span class="semi-checkbox-inner"><input type=checkbox aria-checked="false"><span class="semi-checkbox-inner-display"></span></span></span></div>':name==='mixed'?'<div><span class=semi-checkbox><input type=checkbox><span class=semi-checkbox-inner-display></span></span></div>':name==='proxy'?'<div><span class=semi-checkbox><input type=checkbox></span></div>':'<input type="checkbox">'
  $('main').innerHTML='<div data-e2e=user-detail><div data-e2e=user-info><h1>测试</h1><p><span>抖音号：mock</span></p></div></div><div id="user-tabbar"><div id="semiTablike" aria-selected="true">喜欢</div><button id="manage">'+(manage?'退出管理':'批量管理')+'</button></div><div id="scroll"><div data-e2e="user-like-list">'+
  (manage?'<button id="all">全选</button><span id="count">已选 0 个喜欢的作品</span><button id="remove">取消喜欢</button>':'')+
  '<ul data-e2e="scroll-list">'+Array.from({length:loaded},(_,i)=>'<li><a href="https://www.douyin.com/video/'+(sent+i+1)+'">模拟</a>'+(manage?box:'')+'</li>').join('')+'</ul>'+
  (loaded===remaining||['grow','falseEnd'].includes(name)&&loaded===12?'<p>'+(remaining?'没有更多了':'暂无喜欢的作品')+'</p>':'')+'</div></div>'
  if(residue&&sent>=200){
   const html=Array.from({length:50},(_,i)=>'<li><a href="https://www.douyin.com/video/'+(151+i)+'">旧作品</a>'+(manage?box:'')+'</li>').join('')
   $('ul').insertAdjacentHTML('afterbegin',html)
  }
  $('#manage').onclick=()=>{if(!manage)entrySizes.push(loaded);if(name==='lostClick'&&++enters===1)return;manage=!manage;draw()}
  if(!manage)return
  if(name==='redraw'){
   const element=$('h1');element.hidden=true
   const p=element.parentNode
   p.remove()
   setTimeout(()=>{element.hidden=false;$('[data-e2e=user-detail]').append(p)},420)
  }
  if(name==='sticky82'){
   const scroll=$('#scroll')
   scroll.style.position='relative'
   scroll.style.height='240px'
   scroll.insertAdjacentHTML('afterbegin','<div style="position:sticky;top:0;height:56px;background:black;z-index:3"></div>')
   scroll.scrollTop=68
  }
  if(name==='near50')for(const b of document.querySelectorAll('li input'))b.onclick=e=>e.preventDefault()
  if(name==='promo')$('main').insertAdjacentHTML('beforeend','<div role="dialog">下载电脑客户端</div>')
  if(name==='lateLogin')$('main').insertAdjacentHTML('beforeend','<div role="alert">登录状态已失效，请重新登录</div>')
  if(name==='blocked')$('main').insertAdjacentHTML('beforeend','<div role="dialog" aria-modal="true">请选择</div>')
  if(name==='offline')$('main').insertAdjacentHTML('beforeend','<div role="alert">网络连接失败</div>')
  const update=()=>$('#count').textContent='已选 '+(name==='overshoot'?101:document.querySelectorAll('li :checked').length)+' 个喜欢的作品'
  $('ul').onchange=update
  if(['residuePress','sticky82'].includes(name)){
   let down,up
   $('ul').onmousedown=e=>{down=e.target;up=null}
   $('ul').onmouseup=e=>{if(e.target===down)up=e.target}
   $('ul').onclick=e=>{
    e.preventDefault()
    if(document.elementFromPoint(e.clientX,e.clientY)!==e.target)return
    if(e.target!==up||!e.target.matches('.semi-checkbox-inner-display'))return
    const box=e.target.previousElementSibling
    box.checked=!box.checked;box.setAttribute('aria-checked',String(box.checked));update()
   }
  }
  if(name==='proxy')for(const layer of document.querySelectorAll('li div'))layer.onclick=e=>{
   if(e.target!==layer){e.preventDefault();return}
   layer.querySelector('input').checked=true;update()
  }
  if(name==='mixed')document.querySelectorAll('li div').forEach((layer,i)=>{
   layer.onclick=e=>{
    if(i===1&&e.target===layer.querySelector('input'))return
    e.preventDefault()
    if(i===1||!e.target.matches('.semi-checkbox-inner-display'))return
    layer.querySelector('input').checked=true;update()
   }
  })
  if(['grow','live102'].includes(name))for(const x of document.querySelectorAll('li input'))x.onclick=e=>e.preventDefault()
  if(name==='native')$('#all').insertAdjacentHTML('beforebegin','<input type="checkbox" aria-labelledby="all" id="native">')
  const toggleAll=()=>{if(loaded<1)earlySelect=true;Array.from(document.querySelectorAll('li input')).slice(0,name==='partial'?50:100).forEach(x=>x.checked=true);update()}
  if(name==='native')$('#native').onclick=toggleAll;else if(name!=='noSelect')$('#all').onclick=toggleAll
  $('#remove').onclick=()=>{
   if(nExpected()<document.querySelectorAll('li :checked').length||!document.querySelectorAll('li :checked').length)early=true
   selectedSizes.push(document.querySelectorAll('li :checked').length);calls++;if(name==='stopAtDialog')j.stop()
   const n=document.querySelectorAll('li :checked').length
   const d=document.createElement('div');if(name==='unknown')d.role='dialog'
   d.innerHTML=name==='unknown'?'<div>是否退出？</div><button>确定</button>':'<div>确认取消 '+(name==='mismatch'?n+1:n)+' 个喜欢的作品, 取消后不可恢复</div><div><div><button><span>暂不取消</span></button><button><span>确认取消</span></button></div></div>'
   $('main').append(d)
   const confirm=d.querySelector('button:last-child')
   if(name==='lateButton'||name==='thirdBatch'&&calls===3){
    confirm.disabled=true;setTimeout(()=>confirm.disabled=false,750)
   }
   if(name==='fadeButton'){
    confirm.style.pointerEvents='none';setTimeout(()=>confirm.style.pointerEvents='',480)
   }
   if(name==='stopReady')setTimeout(()=>j.stop(),80)
   confirm.onclick=()=>{
    confirmClicks++
    if(residue)for(const b of document.querySelectorAll('li :checked')){
     const id=b.closest('li').querySelector('a').pathname
     if(submitted.has(id))duplicates=true
     submitted.add(id)
    }
    if(name==='ignoredClick'||confirm.style.pointerEvents==='none')return
    const actual=name==='live98'&&calls===1?50:n
    sent+=actual;remaining-=actual;manage=false;loaded=Math.min(remaining,name==='preload'||name==='smallPages'?50:12);draw()
    if(['slowRefresh','detached','stopRefresh','stuckRefresh','replay'].includes(name)&&calls===1){
     const list=$('[data-e2e=user-like-list]')
     if(name==='detached')list.remove()
     else list.innerHTML='<div aria-busy="true">加载中</div>'
     if(name==='stopRefresh')setTimeout(()=>j.stop(),400)
     if(name!=='stuckRefresh'){
      const delay=name==='replay'?13000:3100
      redrawTimers.push(setTimeout(()=>{draw();$('li a').href='https://www.douyin.com/video/1'},delay))
      redrawTimers.push(setTimeout(draw,delay+(name==='replay'?2600:1400)))
     }
    }
    if(name==='fullMismatch'&&calls===1)setTimeout(()=>{$('li a').href='https://www.douyin.com/video/1'},550)
    if(name==='staleSwitch'&&sent===100)setTimeout(()=>{$('h1').textContent='其他账号'},400)
    if(name==='staleResume'&&sent===100)setTimeout(draw,1600)
    if(name==='live39'&&calls===1)setTimeout(draw,1450)
    if(name==='fullStuck'&&calls===1)setTimeout(()=>{manage=false;draw()},1500)
    if(name.startsWith('stale')&&sent===100){
     for(let i=0;i<11;i++){
      const node=$('li').cloneNode(true)
      node.querySelector('a').href='https://www.douyin.com/video/'+(90+i)
      $('ul').prepend(node)
     }
    }
    if(['live98','live39'].includes(name)&&calls===1){
     for(let i=0;i<(name==='live98'?19:8);i++){
      const node=$('li').cloneNode(true)
      node.querySelector('a').href='https://www.douyin.com/video/'+(i+1)
      $('ul').prepend(node)
     }
     return
    }
    if(name==='reappears')$('li a').href='https://www.douyin.com/video/'+sent
    if(name==='reorder')$('ul').prepend($('ul').lastElementChild)
    if(name==='fullStuck'&&calls===1){manage=true;draw();$('li a').href='https://www.douyin.com/video/1'}
    if(!(name==='residueSilent'&&calls===2)&&(calls>1||!['fullSilent','fullMismatch'].includes(name))&&!['noReceipt','anchors','reorder','emptyOnly'].includes(name)){
     let toast=document.createElement('div');if(name!=='flash')toast.role='status';toast.textContent='取消喜欢成功'
     if(['slowRefresh','replay','detached','stopRefresh','stuckRefresh','thirdBatch','short','reappears','reused','modalToast'].includes(name))toast.textContent='取消成功'
     if(name==='modalToast')toast.role='dialog'
     if(name==='failedToast')toast.textContent='取消失败'
     if(name==='badCount')toast.textContent='成功取消 99 个喜欢的作品'
     if(name==='reused'){
      toast.removeAttribute('role');toast.textContent='正在提交'
      setTimeout(()=>{toast.firstChild.data='取消成功！';setTimeout(()=>toast.remove(),20)},100)
     }
     $('main').append(toast);setTimeout(()=>toast.remove(),['flash','short','failedToast'].includes(name)?25:500)
    }
   }
  }
 }
 draw()
 if(name==='stressUI'){
  const seen=new Set()
  const watch=e=>{if(e.target.matches('li input'))seen.add(+e.target.closest('li').querySelector('a').pathname.split('/').pop())}
  document.addEventListener('change',watch)
  ui.querySelector('#stress').onclick({isTrusted:true})
  const end=performance.now()+18000
  while(performance.now()<end&&!ui.querySelector('#state').textContent.includes('已验证 100 条'))await new Promise(resolve=>setTimeout(resolve,100))
  document.removeEventListener('change',watch)
  result.textContent+=(seen.size===100&&Math.min(...seen)===51&&Math.max(...seen)===150&&!manage&&!calls&&!confirmClicks?'PASS':'FAIL')+' stressUI '+seen.size+' '+Math.min(...seen)+' '+Math.max(...seen)+'\n'
  return
 }
 if(name==='diagUI'){
  ui.querySelector('#diagnose').onclick({isTrusted:true})
  const end=performance.now()+6500
  while(performance.now()<end&&!ui.querySelector('#state').textContent.includes('已验证 1 条'))await new Promise(resolve=>setTimeout(resolve,100))
  result.textContent+=(ui.querySelector('#state').textContent.includes('已验证 1 条')&&!manage&&!calls&&!confirmClicks?'PASS':'FAIL')+' diagUI\n'
  return
 }
 if(name==='pauseUI'){
  const press=id=>ui.querySelector('#'+id).onclick({isTrusted:true}),btn=ui.querySelector('#pause')
  const before=window.confirm;window.confirm=()=>true
  try{press('start')}finally{window.confirm=before}
  press('pause')
  const ok=btn.textContent==='继续'&&btn.dataset.continue==='true'&&ui.querySelector('#accountId').textContent==='mock'
  press('pause')
  const running=btn.textContent==='暂停'&&btn.dataset.continue==='false'
  press('stop')
  await new Promise(resolve=>setTimeout(resolve,150))
  result.textContent+=(ok&&running&&btn.disabled&&!calls?'PASS':'FAIL')+' pauseUI\n'
  return
 }
 if(name==='wrongTab')$('#semiTablike').setAttribute('aria-selected','false')
 const user=LikeDOM.account()
 if(!user||user.id!=='mock')throw Error('profile')
 if(name==='switch')$('h1').textContent='新账号'
 if(name==='login')$('h1').textContent='未登录'
 let j=new LikeJob({user,goal,batch,gap:0,timeout:name==='replay'?15:['slowRefresh','detached','stopRefresh','stuckRefresh','tailGrowth','headShift','slow','badCount','failedToast','emptyOnly','reorder','reappears','noReceipt'].includes(name)?2:4,retries:['tailGrowth','headShift','slow'].includes(name)?0:1,dry:name==='dry',log(msg,color){
  if(name==='grow'&&msg==='核对勾选'&&loaded===12){loaded=18;draw()}
  if(name==='residueStop'&&msg.includes('跳过本批'))j.stop()
  if(msg.includes('核验依据'))proof.push(msg)
  if(color==='pause'){
   pausedReason=msg
   if(['headShift','timeout','blocked','lateLogin','offline','wrongTab'].includes(name))setTimeout(()=>j.stop(),30)
  }
 },render(){}})
 const orig=LikeDOM.read
 LikeDOM.read=()=>{const t=performance.now();try{return orig()}finally{ms+=performance.now()-t;checks++}}
 const jitter=setInterval(()=>{
  if(!manage||document.querySelector('li :checked')||!$('li'))return
  if(name==='tailGrowth'&&loaded>=100&&loaded<remaining){
   const next=$('li').cloneNode(true)
   next.querySelector('a').href='https://www.douyin.com/video/'+(sent+(++loaded))
   $('ul').append(next)
  }
  if(name==='headShift'&&loaded>=100)$('ul').append($('li'))
 },65)
 const timer=setInterval(()=>{
  // 旧作品由定时器清除，触底不能提前覆盖它。
  if(['replay','slowRefresh','detached'].includes(name)&&sent===100&&$('li a')?.pathname==='/video/1')return
  if(['tailGrowth','headShift'].includes(name)&&loaded>=100)return
  if((name.startsWith('stale')&&sent===100&&!manage&&$('li a')?.pathname.endsWith('/100'))||['grow','live98','live39'].includes(name)||name.startsWith('full')||name==='smallPages'||name==='preload'&&manage||name==='manageOnly'&&!manage)return
  if(name==='crossing'){
   const x=$('#scroll'),bottom=x.scrollTop+x.clientHeight>=x.scrollHeight-1
   if(bottom&&!atEnd)crossings++
   atEnd=bottom
   if(crossings<3)return
  }
  if($('#scroll').scrollTop>0&&loaded<remaining&&name!=='timeout'){
   loaded=Math.min(remaining,loaded+(name==='preload'?44:50));draw()
  }
 },name==='slowPage'?1200:name==='slow'?1350:name==='falseEnd'?1100:name==='delay'?850:80)
 if(name==='pause'||name==='stop'||name==='risk'||name==='login'){
  if(name==='risk')$('main').insertAdjacentHTML('beforeend','<div role="alert">操作频繁</div>')
  else if(name!=='login')j.pause()
  setTimeout(()=>{if(calls||!j.paused)result.textContent+='FAIL pause\n'
   if(name==='pause')j.resume();else j.stop()},500)
 }
 const watchdog=setTimeout(()=>{result.textContent+='FAIL '+name+' '+j.state+'\n';j.stop()},30000)
 let t=performance.now()
 await j.run()
 redrawTimers.forEach(clearTimeout);clearTimeout(watchdog);clearInterval(timer);clearInterval(jitter);LikeDOM.read=orig
 const reasons={headShift:'顺序持续变化',blocked:'弹窗',lateLogin:'登录',offline:'网络',wrongTab:'喜欢列表',risk:'验证',login:'登录'}
 const negative=['noReceipt','reappears','badCount','failedToast','reorder','emptyOnly'].includes(name)
 const correctProof=name==='short'?proof.length===3&&proof.every(p=>p.includes('取消成功')):name==='anchors'?proof.length===2&&proof.every(p=>p.includes('前移')):true
 let pass=(name!=='grow'||selectedSizes.join(',')==='18')&&(name!=='smallPages'||selectedSizes.join(',')==='50,50,14')&&(name!=='tailGrowth'||selectedSizes.join(',')==='100,100,100')&&correctProof&&(!negative||calls===1&&j.done===0&&j.color==='err')&&!earlySelect&&(name!=='preload'||entrySizes.join(',')==='138,130,30'&&selectedSizes.join(',')==='100,100,30')&&(!reasons[name]||pausedReason.includes(reasons[name]))&&!early&&j.done===expect&&sent===(negative?Math.min(total,goal,batch):expect)&&
 (expect>0?j.color==='ok':name==='dry'?j.selected===0&&!manage&&calls===0&&j.state.includes('验证 5'):name==='stopAtDialog'?calls===1&&j.cancel:name==='unknown'||name==='mismatch'||negative?calls===1&&j.color==='err':calls===0&&j.color!=='ok')
 if(['slowRefresh','detached','replay'].includes(name))pass=pass&&confirmClicks===2&&calls===2&&proof[0]?.includes('取消成功')
 if(['stopRefresh','stuckRefresh'].includes(name))pass=calls===1&&confirmClicks===1&&!j.done&&j.pending===100&&(name==='stopRefresh'?j.cancel:j.state.includes('加载'))
 if(name==='ignoredClick')pass=confirmClicks===1&&calls===1&&!sent&&!j.done&&j.state.includes('弹窗仍在')
 if(name==='stopReady')pass=!confirmClicks&&calls===1&&!sent&&!j.done&&j.cancel
 if(name==='thirdBatch')pass=pass&&confirmClicks===4&&j.batches===4&&selectedSizes.join(',')==='62,62,62,31'
 if(name==='live98')pass=calls===1&&sent===50&&j.done===0&&j.pending===98&&j.color==='err'
 if(name==='live39')pass=pass&&calls===1
 if(name==='fullMismatch')pass=calls===1&&j.done===0&&j.color==='err'
 if(name==='fullSilent'||name==='fullStuck')pass=pass&&calls===2
 if(name.startsWith('stale'))pass=name==='staleResume'?j.done===200&&sent===200&&calls===2&&j.batches===2:calls===1&&sent===100&&j.done===0&&j.color==='err'
 if(residue){
  pass=!duplicates&&submitted.size===sent&&j.color!=='ok'&&!early&&confirmClicks===calls
  if(name==='residueSilent')pass=pass&&calls===2&&j.done===100&&j.pending===100&&!j.held.size
  else if(name==='residueStop')pass=pass&&j.cancel&&calls===2&&j.held.size===100
  else pass=pass&&j.done===expect&&sent===expect+100&&j.held.size===100&&j.batches===calls-1
 }
 if(name==='near50')pass=pass&&selectedSizes[0]===42&&entrySizes[0]===42
 if(name==='topup')pass=pass&&selectedSizes.join(',')==='50,50,20'&&entrySizes[0]>=50
 if(name==='slowPage')pass=pass&&selectedSizes.join(',')==='50'
 fetch('/progress',{method:'POST',body:name+' '+j.state});result.textContent+=[pass?'PASS':'FAIL',name,j.done,j.batches,calls,checks,Math.round(performance.now()-t),ms.toFixed(2),j.state,['preload','smallPages','partial','timeout'].includes(name)?'进入时 '+entrySizes+' 提交时 '+selectedSizes:proof.join(' / ')].join(' ')+'\n'
}
const ui=window.panel
const historyPane=ui.querySelector('section'),view=ui.querySelector('#overview')
const isHidden=historyPane.hidden
ui.querySelector('#history').onclick({isTrusted:true})
const h=historyPane.offsetHeight
for(let i=0;i<120;i++)historyPane.appendChild(document.createElement('p')).textContent='模拟步骤 '+i
const stable=view.hidden&&h>0&&h===historyPane.offsetHeight&&historyPane.scrollHeight>h&&ui.querySelector('#stop').offsetHeight>0
ui.querySelector('#history').onclick({isTrusted:true})
ui.querySelector('#help').onclick({isTrusted:true})
const help=!ui.querySelector('#guide').hidden
ui.querySelector('#help').onclick({isTrusted:true})
ui.querySelector('#all').onclick({isTrusted:true})
const allMode=ui.querySelector('input').parentElement.hidden
ui.querySelector('#limit').onclick({isTrusted:true})
result.textContent+=(isHidden&&stable&&help&&allMode&&!view.hidden&&historyPane.hidden?'PASS':'FAIL')+' history-help-scope\n'
result.textContent+=(ui?.querySelectorAll('button').length===11&&ui.querySelector('#guide #stress')&&ui.querySelector('#guide #diagnose')&&ui.querySelector('#nickname')&&ui.querySelector('#accountId')&&!ui.querySelector('#resume')&&!ui.querySelector('#dry')&&ui.querySelectorAll('article b').length===3&&ui.querySelector('input').value==='1'&&ui.querySelector('header').offsetWidth>0?'PASS':'FAIL')+' panel\n'
for(let args of [['sticky82',82,50,50,50],['near50',92,92,50,92],['stressUI',155,100,100,0],['diagUI',8,1,1,0],['residuePress',305,Infinity,100,205],['residueAll',330,Infinity,100,230],['residueLimit',330,213,100,113],['residueSilent',330,Infinity,100,100],['residueStop',330,Infinity,100,100],['slowRefresh',201,200,100,200],['detached',201,200,100,200],['stopRefresh',201,200,100,0],['stuckRefresh',201,200,100,0],['replay',201,200,100,200],['thirdBatch',217,217,76,217],['lateButton',8,8,50,8],['fadeButton',9,9,50,9],['ignoredClick',8,8,50,0],['stopReady',8,8,50,0],['topup',175,120,50,120],['slowPage',180,50,50,50],['live98',180,98,100,0],['live39',150,39,50,39],['fullSilent',30,18,100,18],['fullStuck',30,18,100,18],['fullMismatch',30,18,100,0],['live102',102,100,100,100],['mixed',8,3,3,3],['grow',18,18,100,18],['proxy',8,3,3,3],['pauseUI',4,4,100,4],['smallPages',300,114,100,114],['staleResume',250,200,100,200],['stalePersistent',250,200,100,0],['staleSwitch',250,200,100,0],['tailGrowth',800,300,100,300],['headShift',400,100,100,0],['short',217,217,100,217],['anchors',250,200,100,200],['reused',10,10,10,10],['modalToast',6,6,6,6],['reappears',10,5,5,0],['badCount',10,5,5,0],['failedToast',10,5,5,0],['reorder',10,5,5,0],['emptyOnly',5,5,5,0],['preload',230,230,100,230],['partial',115,100,100,100],['flash',6,6,100,6],['manageOnly',110,100,100,100],['native',141,100,100,100],['noSelect',8,8,100,8],['promo',5,5,100,5],['lostClick',5,5,100,5],['redraw',5,5,100,5],['blocked',5,5,100,0],['lateLogin',5,5,100,0],['offline',5,5,100,0],['crossing',110,100,100,100],['slow',110,100,100,100],['falseEnd',110,100,100,100],['switch',3,1,1,0],['login',3,1,1,0],['mismatch',3,1,1,0],['stopAtDialog',5,1,1,0],['multi',217,Infinity,100,217],['delay',120,100,100,100],['exact',23,13,7,13],['dry',9,5,100,0],['pause',3,3,100,3],['stop',5,1,1,0],['risk',5,1,1,0],['unknown',5,1,1,0],['wrongTab',5,1,1,0],['overshoot',5,1,1,0],['noReceipt',2,1,1,0],['timeout',110,18,100,18]])if(!location.search||location.search.slice(1).split(',').includes(args[0]))await test(...args)
result.textContent+='END'
})().catch(e=>document.querySelector('pre').textContent+=e.stack)
.finally(()=>fetch('/result',{method:'POST',body:document.querySelector('pre').textContent}))
