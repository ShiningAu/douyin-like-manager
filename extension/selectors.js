const LikeDOM=(()=>{
 const S={
  tab:'#user-tabbar #semiTablike[aria-selected=true]',bar:'#user-tabbar',
  list:'[data-e2e=user-like-list]',rows:'[data-e2e=scroll-list] > li',
  link:'a[href*="/video/"],a[href*="/note/"]',box:'input[type=checkbox]',
  dialog:'[role=dialog],[role=alertdialog],[aria-modal=true],dialog[open],.semi-modal-wrap,.semi-modal,.semi-popconfirm,.ant-modal,[class*="modal-mask"],[class*="dialog-mask"],[data-e2e=login-modal]',
  notice:'[role=alert],[role=status],.semi-toast,.semi-notification,[class*=toast i],[class*=notice i]',
  verify:'iframe[src*="captcha"],iframe[src*="verifycenter"],#captcha_container,[id*=captcha_verify]',
  buttons:'button,[role=button],span,div,label,p'
 }
 const all=(e,q)=>[...e.querySelectorAll(q)], visible=e=>!!e?.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'
 const txt=e=>e.textContent.replace(/\s/g,'')
 function one(a){if(a.length>1)throw Error('匹配到多个控件');return a[0]}
 function find(e,re){
  const hits=[]
  const walk=document.createTreeWalker(e,NodeFilter.SHOW_ELEMENT,{acceptNode(v){
   if(v.matches('li,[data-e2e=scroll-list],svg'))return NodeFilter.FILTER_REJECT
   return v.childElementCount<6&&v.matches(S.buttons)&&re.test(txt(v))&&visible(v)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP
  }})
  while(walk.nextNode())hits.push(walk.currentNode)
  return one(hits.filter(x=>!hits.some(y=>x!==y&&x.contains(y))))
 }
 function account(){
  const info=one(all(document,'[data-e2e=user-detail] [data-e2e=user-info]').filter(visible))
  const name=info?.querySelector('h1')?.innerText.trim()
  const id=info&&all(info,'p span,p').map(x=>x.innerText.trim().match(/^抖音号[：:]\s*(\S+)/)?.[1]).find(Boolean)
  if(!name||name==='未登录'||!id)return null
  return {name,id}
 }
 const promptPattern=/^确认取消(\d+)个喜欢的作品[,，]取消后不可恢复[。！!]?暂不取消确认取消$/
 function official(){
  const found=[]
  for(const b of all(document,'button').filter(e=>txt(e)==='确认取消'&&visible(e))){
   let d=b.parentElement
   for(let i=0;d&&i<6;i++,d=d.parentElement){
    if(promptPattern.test(txt(d))){found.push(d);break}
   }
  }
  return found
 }
 const success=/^(?:取消成功|已取消喜欢|取消喜欢成功|成功取消喜欢|已成功取消喜欢|(?:已)?成功取消\d+个喜欢的作品|(?:已)?取消\d+个喜欢的作品成功)[！!。]?$/
 const failure=/取消(?:喜欢)?失败|未能取消喜欢|部分(?:作品)?取消失败/
 function feedback(s){
  return success.test(s)||failure.test(s)
 }
 function newNotices(records){
  const messages=new Set()
  function inspect(el){
   if(!el?.isConnected||el.closest('li,[data-e2e=scroll-list],script,style')||el.childElementCount>10)return
   const message=txt(el)
   if(message.length<=70&&feedback(message)&&visible(el))messages.add(message)
  }
  for(const record of records){
   if(record.type==='characterData')inspect(record.target.parentElement)
   for(const node of record.addedNodes){
    const el=node.nodeType===1?node:node.parentElement
    if(!el||el.closest('li,[data-e2e=scroll-list]'))continue
    inspect(el)
    if(el.childElementCount&&el.textContent.length<=120)
     for(const child of el.querySelectorAll('span,div,p,[role=status]'))inspect(child)
   }
  }
  return [...messages]
 }
 function guard(){
  const prompts=official()
  const shown=all(document,S.dialog).filter(visible)
  const notices=all(document,S.notice).filter(e=>visible(e)&&!e.closest('li')).map(txt)
  const feedbackOnly=d=>feedback(txt(d))&&!d.querySelector('button,input,a,[role=button]')&&!d.matches('[aria-modal=true],dialog')
  notices.push(...shown.filter(feedbackOnly).map(txt))
  const messages=[...notices,...shown.map(txt)]
  const login=all(document,'[data-e2e=login-modal],#douyin-header button,h1').some(e=>visible(e)&&(e.matches('[data-e2e=login-modal]')||/^(未登录|登录|扫码登录)$/.test(txt(e))))||
   messages.some(s=>/登录失效|登录已过期|登录状态已失效|请先登录|请重新登录|扫码登录|验证码登录/.test(s))
  const risk=all(document,S.verify).some(visible)||messages.some(s=>/验证码|安全验证|滑块|操作频繁|过于频繁|账号异常|帐号异常|操作受限|访问受限|稍后再试|达到上限/.test(s))
  // 只放过不阻塞页面的已知推广提示。未知对话框不自动点。
  const blocking=shown.filter(d=>{
   if(feedbackOnly(d)||prompts.some(p=>d.contains(p)))return false
   if(d.matches('[aria-modal=true],[role=alertdialog],dialog,.semi-modal,.ant-modal,[class*="-mask"]'))return true
   return !/^(下载电脑客户端|下载客户端|开启桌面通知|桌面便捷访问|开启消息通知)[，。！!]?$/u.test(txt(d))
  })
  const unknown=all(document,'button').some(e=>visible(e)&&txt(e)==='确认取消'&&!prompts.some(d=>d.contains(e)))
  const offline=!navigator.onLine||messages.some(s=>/网络异常|网络连接失败|网络已断开|网络不可用/.test(s))
  return {login,unknown,risk,offline,notices,dialogs:[...prompts,...blocking.filter(x=>!blocking.some(y=>y!==x&&x.contains(y)))]}
 }
 function ready(){
  return all(document,S.tab).some(visible)&&all(document,S.list).some(visible)
 }
 function read(){
  const tab=one(all(document,S.tab).filter(visible))
  if(!tab||!txt(tab).startsWith('喜欢'))throw Error('请登录，打开我的 → 喜欢')
  const list=one(all(document,S.list).filter(visible))
  if(!list)throw Error('未找到独立喜欢列表')
  const bar=tab.closest(S.bar), enter=find(bar,/^批量管理$/), managing=!!find(bar,/^退出管理$/)
  const items=new Map()
  for(const row of all(list,S.rows)){
   const link=row.querySelector(S.link), box=row.querySelector(S.box)
   const id=link?.pathname.match(/^\/(?:video|note)\/(\d+)\/?$/)?.[1]
   if(!id||link.hostname!=='www.douyin.com'||items.has(id)){
    if(box?.checked)throw Error('勾选项标识异常')
    continue
   }
   items.set(id,box)
  }
  const selected=[...items].filter(([,b])=>b?.checked).map(([id])=>id)
  const count=managing&&find(list,/^已选\d+个喜欢的作品$/)
  const total=count?Number(txt(count).match(/\d+/)[0]):null
  const pick=[...items].filter(([,b])=>b&&!b.disabled&&b.getAttribute('aria-disabled')!=='true')
  const empty=!!find(list,/^(还没有喜欢的作品|暂无喜欢的作品|暂无作品|你还没有喜欢的作品|还没有喜欢的内容)$/)
  return {exit:find(bar,/^退出管理$/),list,items,selected,total,pick,empty,enter,managing,
   busy:!!list.querySelector('[aria-busy="true"]')||!!find(list,/^(加载中|正在加载)[.。…]*$/),
   end:empty||!!find(list,/^(暂时没有更多了|没有更多了|已经到底了|到底了|已全部加载)[~～！!。]?$/),
   select:()=>{
    const label=find(list,/^全选$/)
    if(!label)return null
    if(list.querySelector('input.semi-checkbox-input[aria-labelledby]'))return label
    const boxes=all(list,'input[type=checkbox][aria-labelledby]').filter(b=>!b.closest('li')&&visible(b))
    const box=one(boxes)
    if(box&&!box.checked&&!box.disabled&&box.getAttribute('aria-disabled')!=='true'){
     const text=document.getElementById(box.getAttribute('aria-labelledby'))
     if(text&&list.contains(text)&&txt(text)==='全选')return box
    }
    return label
   },remove:()=>find(list,/^取消喜欢$/)}
 }
 function container(list){
  let x=list
  while(x&&(!/auto|scroll/.test(getComputedStyle(x).overflowY)||x.scrollHeight<=x.clientHeight))x=x.parentElement
  x??=document.scrollingElement
  return x
 }
 function scroll(list,mode){
  const x=container(list),max=Math.max(0,x.scrollHeight-x.clientHeight)
  const step=Math.max(180,Math.floor(x.clientHeight*.88),Math.ceil(max/14))
  const top=mode==='next'?max:mode===true?0:mode==='back'?Math.max(0,max-x.clientHeight*1.25):Math.min(max,x.scrollTop+step)
  if(Math.abs(top-x.scrollTop)>1)x.scrollTo({top,behavior:'instant'})
 }
 function bottom(list){
  const x=container(list)
  return x.scrollTop+x.clientHeight>=x.scrollHeight-3
 }
 function confirmButton(d,n){
  const s=txt(d)
  const match=s.match(promptPattern)
  if(match){
   const buttons=all(d,'button').filter(visible)
   if(+match[1]!==n||buttons.length!==2||txt(buttons[0])!=='暂不取消'||txt(buttons[1])!=='确认取消')throw Error('确认框数量或按钮不符')
   const btn=buttons[1]
   // 弹窗刚挂载时可能处于入场动画或禁用阶段。
   if(btn.matches(':disabled')||btn.closest('[inert],[aria-disabled=true],[aria-busy=true],[aria-hidden=true]'))return null
   for(let a=btn;a&&a!==document.body;a=a.parentElement){
    const css=getComputedStyle(a)
    if(css.visibility!=='visible'||Number(css.opacity)<.95||a===btn&&css.pointerEvents==='none')return null
    if(a.getAnimations?.().some(x=>x.playState==='running'&&x.effect?.getComputedTiming().iterations===1))return null
   }
   return btn
  }
  throw Error('未知弹窗，未点击确认')
 }
 function card(box){
  const layer=box?.closest('.semi-checkbox')?.parentElement
  return layer?.matches('div')&&layer.closest('li')&&layer.children.length===1&&!layer.closest('a,button')?layer:null
 }
 function targets(box){
  if(!box||box.disabled||box.getAttribute('aria-disabled')==='true')return []
  const wrap=box.closest('.semi-checkbox')
  const display=wrap?.querySelector('.semi-checkbox-inner-display')
  return [display,box,card(box),wrap].filter(x=>x&&x.closest('li')===box.closest('li')&&!x.closest('a,button,[inert],[aria-disabled=true]'))
 }
 // 仅用于单个作品的 Semi 勾选图层，不用于全选、取消或确认。
 function press(box,target,panel){
  if(!target?.matches('.semi-checkbox-inner-display')||target.closest('.semi-checkbox')!==box.closest('.semi-checkbox'))return false
  // 同步移除助手自身的命中区域，离开本次事件处理前立即恢复。
  const saved=panel?.style.pointerEvents
  if(panel)panel.style.pointerEvents='none'
  try{
   const hit=()=>{
    const r=target.getBoundingClientRect()
    if(!r.width||!r.height)return false
    return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('.semi-checkbox')===box.closest('.semi-checkbox')
   }
   if(!hit())target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
   if(!hit())throw Error('勾选框被遮挡，请关闭遮挡窗口后重试，未提交')
   return dispatchPress(box,target)
  }finally{if(panel)panel.style.pointerEvents=saved}
 }
 function dispatchPress(box,target){
  if(!box.isConnected||!target.isConnected)throw Error('勾选控件已更新，请核对页面')
  const rect=target.getBoundingClientRect()
  const init={bubbles:true,cancelable:true,composed:true,view:window,button:0,detail:1,
   clientX:rect.left+rect.width/2,clientY:rect.top+rect.height/2,pointerId:1,pointerType:'mouse',isPrimary:true}
  for(const type of ['pointerdown','mousedown','pointerup','mouseup']){
   if(!target.isConnected)break
   const EventType=type.startsWith('pointer')?PointerEvent:MouseEvent
   target.dispatchEvent(new EventType(type,{...init,buttons:type.endsWith('down')?1:0}))
  }
  if(target.isConnected&&!box.checked&&box.getAttribute('aria-checked')!=='true')
   target.dispatchEvent(new PointerEvent('click',{...init,buttons:0}))
  return true
 }
 return {press,onLikes:()=>all(document,S.tab).filter(visible).length===1,targets,card,success,failure,atTop:list=>container(list).scrollTop<3,newNotices,ready,bottom,account,guard,read,scroll,confirmButton}
})()

