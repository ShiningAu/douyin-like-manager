class LikeJob {
 constructor(opts){
  Object.assign(this,opts,{state:"准备中",active:true,paused:false,done:0,failed:0,round:0,batches:0,
   url:location.href,started:performance.now(),removed:new Set(),held:new Set(),pending:0})
 }
 remaining(){return this.goal-this.done-this.held.size}
 excluded(id){return this.held.has(id)||this.removed.has(id)}
 seconds(){return ((this.ended??this.freeze??performance.now())-this.started)/1000}
 say(state,color='run'){
  this.state=state;this.color=color;this.log(state,color);this.render()
 }
 pause(reason='已暂停'){
  if(!this.active||this.paused)return
  this.last=this.state;this.paused=true;this.freeze=performance.now();this.say(reason,'pause');this.wake?.()
 }
 resume(){
  if(!this.active||!this.paused)return
  this.started+=performance.now()-this.freeze;this.freeze=null;this.paused=false
  this.wake?.();this.say(this.last||'正在继续')
 }
 stop(){
  if(!this.active)return
  this.cancel=true;this.wake?.()
 }
 wait(ms=350){
  return new Promise(resolve=>{
   const finish=()=>{clearTimeout(timer);this.wake=null;resolve()}
   const timer=setTimeout(finish,ms);this.wake=finish
  })
 }
 check(){
  if(this.cancel||location.href!==this.url||location.pathname!='/user/self')throw Error('任务停止或页面已切换')
 }
 click(el){
  this.check()
  if(this.paused||!el?.isConnected||el.disabled||el.getAttribute('aria-disabled')==='true')throw Error('操作控件不可用')
  el.click()
 }
 // 每次重新读取页面，在同一事件循环内校验并点击。
 async until(fn,limit=this.timeout,retry=false){
  let deadline=this.seconds()+limit,tries=0,peak=0,missing,extended=false
  for(;;){
   this.check()
   if(this.paused){await this.wait(30000);continue}
   const g=LikeDOM.guard()
   if(this.receiving)this.capture(g.notices)
   const user=LikeDOM.account()
   if(g.offline){this.pause('网络连接中断，恢复网络后请点继续');continue}
   if(g.login){this.pause('请手动登录并打开个人喜欢页，核对账号后继续');continue}
   if(g.risk){this.pause('请手动完成验证或检查平台限制，处理后点继续');continue}
   if(!innerWidth||!innerHeight){this.pause('请恢复浏览器窗口，然后点继续');continue}
   if(!user||!LikeDOM.ready()){
    // 提交后列表可能整体卸载。只在账号和喜欢页仍匹配时被动等待。
    if(this.confirmed&&this.pending&&user&&LikeDOM.onLikes()){
     if(user.id!==this.user.id||user.name!==this.user.name)throw Error('账号已变化，请重新开始')
     if(g.unknown||g.dialogs.some(d=>d!==this.confirmNode))throw Error('出现其他弹窗，未继续确认')
     if(this.seconds()>=deadline)throw Error('喜欢列表重新加载超时')
     await this.wait(250);continue
    }
    missing??=this.seconds()
    if(this.seconds()-missing<Math.min(2,limit)&&this.seconds()<deadline){await this.wait(180);continue}
    if(this.pending)throw Error('提交后页面变化，请人工核对')
    this.pause(user?'喜欢列表不可用，请返回我的 → 喜欢后继续':'未读到账号，请检查个人主页是否已加载')
    missing=null;deadline=this.seconds()+limit;continue
   }
   missing=null
   if(!this.user||user.id!==this.user.id||user.name!==this.user.name)throw Error('账号已变化，请重新开始')
   if(g.unknown)throw Error('未识别的确认弹窗，已停止')

   if(g.dialogs.length&&(!this.allowDialog||g.dialogs.length!==1)){
    if(this.pending)throw Error('出现其他弹窗，未继续确认')
    this.pause('请手动处理挡住页面的弹窗，然后点继续');continue
   }
   const v=LikeDOM.read()
   // 保留原始列表和官方选中数，仅从候选集剔除本次已经提交的编号。
   v.available=v.items.size
   if(this.held.size||this.removed.size){
    for(const id of v.items.keys())if(this.excluded(id))v.available--
    v.pick=v.pick.filter(([id])=>!this.excluded(id))
   }
   if(this.dry&&this.skip){
    v.available=Math.max(0,v.available-this.skip)
    v.pick=v.pick.slice(this.skip)
   }
   this.loaded=v.items.size;this.selected=v.total??v.selected.length
   if(v.total>100)throw Error('已选超过 100')
   const progress=Math.min(this.progressLimit??100,v.managing?v.pick.length:v.items.size)
   if(retry&&progress>peak){
    peak=progress
    deadline=this.seconds()+limit
   }
   if(retry)this.remainingWait=Math.max(0,Math.ceil(deadline-this.seconds()))
   const result=fn(v,g)
   if(result){this.remainingWait=null;return result}
   if(this.seconds()>=deadline){
    if(retry&&tries>=this.retries&&!extended){
     extended=true
     this.pause(v.pick.length>=this.progressLimit?'本批作品顺序持续变化，请停止滚动后点继续':'加载停滞 · 已有 '+v.pick.length+' 条。请检查网络或手动滚动后点继续')
     deadline=this.seconds()+limit;continue
    }
    if(!retry||tries++>=this.retries)throw Error(this.pending?(this.verifyReason||'未识别到官方确认框'):this.state+'超时，请检查网络和页面')
    this.log('重新检查加载 '+tries,'warn');deadline=this.seconds()+limit
    LikeDOM.scroll(v.list,"back")
   }
   await this.wait(retry?150:350)
  }
 }
 assertSelection(v,ids){
  if(!v.managing||v.total!==ids.length||v.selected.length!==ids.length||v.selected.some(id=>!ids.includes(id)))
   throw Error('选中数量或作品变化，已阻止提交')
 }
 assertBatch(v,count){
  const target=Math.min(this.batch,100,this.remaining())
  if(count>target||count<1||v.items.size<count)throw Error('列表数量变化，已停止')
  if(this.plan?.length!==count||this.plan.some(id=>!v.items.has(id)||this.excluded(id)))throw Error('本批作品变化，已停止')
 }
 async prepare(n){
  this.progressLimit=n;this.plan=null
  this.say('检查喜欢列表')
  // 两个模式都能触发懒加载。每次新增重置静默计时，到达目标即结束。
  let lastCount=-1,changedAt=0,lastProbe=-Infinity,turns=0
  const needMore=(v,size,management)=>{
   const now=this.seconds()
   if(size>=n||v.end)return false
   // 小批次已接近上限时不再触底，给官方全选留出空间。
   if(!this.dry&&n<100&&size>=Math.ceil(n*.8)&&v.items.size===size&&!v.busy){
    if(!management&&!LikeDOM.atTop(v.list))LikeDOM.scroll(v.list,true)
    return false
   }
   if(size>lastCount){
    lastCount=size;changedAt=now;lastProbe=-Infinity;turns=0
    this.say('翻页补载 · 已有 '+size+' / '+n+' 条')
   }
   const quiet=Math.min(this.timeout*.75,management?1.35:2.1)
   if(now-changedAt>=quiet&&!v.busy)return false
   if(now-lastProbe>=.45&&turns<3){
    lastProbe=now;turns++
    LikeDOM.scroll(v.list,LikeDOM.bottom(v.list)?'back':'next')
   }else if(!LikeDOM.bottom(v.list)&&now-lastProbe>=.12)LikeDOM.scroll(v.list,'next')
   return true
  }
  const initialLoad=await this.until(v=>{
   if(v.selected.length||v.total>0)throw Error('请先退出已有勾选，再启动')
   if(v.managing||v.empty)return true
   if(!v.items.size)return
   if(!v.available&&v.end&&!v.busy)return 'end'
   return !needMore(v,v.available,false)
  },this.timeout,true)
  if(initialLoad==='end')return []
  this.say('等待批量管理 · 已加载 '+this.loaded+' 条')
  let attempts=0,lastClick=-Infinity,emptySince,initial=-1,changed=0
  const empty=await this.until(v=>{
   if(v.empty&&!v.items.size&&!v.busy){
    emptySince??=this.seconds()
    if(this.seconds()-emptySince>=.8)return 'empty'
    return
   }
   emptySince=null
   if(v.managing&&v.total!==null){this.assertSelection(v,[]);return true}
   if(!v.items.size)return
   const first=v.items.keys().next().value
   if(initial!==first){initial=first;changed=this.seconds();return}
   if(this.seconds()-changed<.3)return
   if(v.enter&&!v.managing&&!v.selected.length&&attempts<=this.retries&&this.seconds()-lastClick>1.6){
    this.say(attempts?'管理入口未响应 · 重试 '+attempts:'正在进入批量管理')
    attempts++;lastClick=this.seconds();this.click(v.enter)
   }
  })
  if(empty==='empty')return []
  this.say('正在确定本批数量')
  lastCount=-1
  let scrollAt=0,signature='',stable=0
  let count=await this.until(v=>{
   this.assertSelection(v,[])
   const now=this.seconds(),available=v.pick.length
   if(!available){
    if(v.items.size&&!v.available&&v.end&&!v.busy)return 'end'
    if(v.empty&&!v.busy&&!v.items.size)return 'empty'
    if(now-scrollAt>.5){LikeDOM.scroll(v.list);scrollAt=now}
    return
   }
   if(needMore(v,available,true))return
   const take=Math.min(n,available)
   const planned=v.pick.slice(0,take).map(([id])=>id)
   const key=planned.join(',')
   if(key!==signature){
    signature=key;stable=now
    this.say('本批准备取消 '+take+' 条')
    return
   }
   if(now-stable<.15)return
   this.plan=planned
   return take
  },this.timeout,true)
  if(count==='empty'||count==='end')return []
  this.say('核对勾选')
  let ids=[],expected=0,allAt=null,clickedAt,nextId,attempt,preferred=0,tried
  while(ids.length<this.plan.length){
   await this.until(v=>{
    clickedAt=this.seconds()
    this.assertSelection(v,ids)
    this.assertBatch(v,count)
    if(this.plan.some(id=>!v.items.has(id)))throw Error('本批作品已变化，请重新检查列表')
    // 补载刚完成时，仍在用户上限内才扩大计划。
    if(!expected&&allAt===null&&count<n&&v.pick.length>count&&v.items.size===v.pick.length&&v.items.size<=n){
     const expanded=v.pick.map(([id])=>id)
     if(expanded.some(id=>this.removed.has(id)))throw Error('已处理的作品重新出现')
     this.plan=expanded;count=expanded.length
    }
    if(!this.dry&&!expected&&allAt!==false&&v.available===v.items.size&&(count===100||v.items.size===count)&&v.select()){
     this.log('使用官方全选 · '+count+' 条');expected=count;allAt=this.seconds();this.click(v.select())
    }else{
     const next=v.pick.find(([id])=>this.plan.includes(id)&&!ids.includes(id))
     if(!next)throw Error('可选项不足')
     if(!expected)this.log('逐条选择 · 已加载 '+v.items.size+' 条，可选 '+v.pick.length+' 条，本批上限 '+n+' 条')
     nextId=next[0];expected++
     const choices=LikeDOM.targets(next[1])
     attempt=choices[preferred]?preferred:0;tried=new Set([attempt])
     if(!LikeDOM.press(next[1],choices[attempt],this.panel))this.click(choices[attempt])
    }
    return true
   })
   await this.until(v=>{
    if(v.selected.some(id=>!this.plan.includes(id)))throw Error('勾选结果与核实过的作品不符，已停止')
    if(!v.managing||v.total>expected||v.selected.length>expected)throw Error('官方选择数量异常')
    if(v.total!==expected||v.selected.length!==expected){
     if(typeof allAt==="number"&&this.seconds()-allAt>=.65&&v.total>0&&v.total===v.selected.length&&v.total<count){
      if(v.selected.some(id=>this.removed.has(id)))throw Error('已处理的作品重新出现')
      this.assertBatch(v,count)
      this.say('按实际勾选处理 '+v.total+' 条')
      this.plan=v.selected.slice();ids=v.selected;expected=v.total;allAt=false;return true
     }
     if(typeof allAt==="number"&&this.seconds()-allAt>=1.5&&v.total===0&&!v.selected.length){
      this.say('全选未生效 · 正在逐条核对')
      allAt=false;expected=0;return true
     }
     const elapsed=this.seconds()-clickedAt
     if(elapsed>=.8&&nextId&&v.total===ids.length&&v.selected.length===ids.length){
      this.assertSelection(v,ids);this.assertBatch(v,count)
      const box=v.pick.find(([id])=>id===nextId)?.[1]
      const choices=LikeDOM.targets(box)
      const index=choices.findIndex((el,i)=>!tried.has(i))
      if(index>=0&&box.getAttribute('aria-checked')!=='true'){
       attempt=index;tried.add(index);clickedAt=this.seconds()
       this.log('第 '+expected+' 条切换勾选控件 '+(index+1))
       if(!LikeDOM.press(box,choices[index],this.panel))this.click(choices[index])
       return
      }
     }
     if(elapsed>=Math.min(3,this.timeout*.85))throw Error('勾选未同步 · 预期 '+expected+'，抖音 '+(v.total??'未知')+'，勾选框 '+v.selected.length+'。请退出管理再启动')
     return
    }
    if(ids.some(id=>!v.selected.includes(id))||v.selected.some(id=>this.removed.has(id)))throw Error('重复或失效的作品')
    if(nextId){
     if(!v.selected.includes(nextId))throw Error('选中作品与目标不符，未提交')
     preferred=attempt
    }
    ids=v.selected;return true
   })
   if(ids.length&&ids.length<count&&ids.length%10===0){this.say('已勾选 '+ids.length+' / '+count);await this.wait(16)}
  }
  await this.until(v=>{
   this.assertSelection(v,ids)
   this.assertBatch(v,ids.length)
   return true
  })
  this.log('官方计数与作品编号核对通过 · '+ids.length+' 条')
  return ids
 }
 record(ids,proof){
  this.log('核验依据 · '+proof,'ok')
  this.receiving=false;this.pending=0;this.allowDialog=false;ids.forEach(id=>this.removed.add(id))
  this.done+=ids.length;this.batches++;this.say('本批已核实 '+ids.length+' 条','ok')
 }
 async interval(){
  if(this.remaining()<=0)return
  this.say('批次间隔')
  const end=this.seconds()+this.gap
  await this.until(v=>{if(this.seconds()>=end){LikeDOM.scroll(v.list,true);return true}},this.gap+2)
 }
 async submit(ids){
  const n=ids.length,chosen=new Set(ids)
  this.say('提交前复核')
  let prefix=false,receipt='',failure='',anchors=[],stableSince=null,previous='',proof=''
  this.confirmed=false
  this.verifyReason=null
  this.capture=messages=>{
   for(const text of messages){
    if(LikeDOM.failure.test(text)){failure='平台报告取消失败';continue}
    if(!LikeDOM.success.test(text))continue
    const amount=text.match(/\d+/)
    if(amount&&Number(amount[0])!==n){failure='成功提示数量与本批不符';continue}
    if(this.confirmed&&!receipt){receipt=text;this.log('已收到官方提示 · '+text,'ok')}
   }
  }
  await this.until((v,g)=>{
   if(g.notices.some(s=>LikeDOM.success.test(s)||LikeDOM.failure.test(s)))return
   this.assertSelection(v,ids)
   this.assertBatch(v,n)
   if(this.dry||!n||n>100||n>this.remaining())throw Error('超出范围')
   const before=[...v.items.keys()]
   // 仅当本批恰好占据列表头部，才可用紧接其后的作品核对列表前移。
   prefix=ids.every((id,i)=>before[i]===id)
   if(prefix)anchors=before.slice(n,n+3)
   this.pending=n;this.allowDialog=true;this.receiving=true
   this.click(v.remove());return true
  })
  this.say('等待确认弹窗 · '+n+' 条')
  let candidate=null,readySince=null,resetAt=null,probeAt=null
  const checkFailure=()=>{
   if(failure){
    if(failure==='平台报告取消失败')this.failed+=n
    throw Error(failure)
   }
  }
  // 各环节单独计时。只发送一次确认，不因网站响应慢而重复提交。
  await this.until((v,g)=>{
   checkFailure()
   if(!g.dialogs.length){candidate=null;return}
   const dialog=g.dialogs[0]
   this.assertSelection(v,ids)
   this.assertBatch(v,n)
   const btn=LikeDOM.confirmButton(dialog,n)
   this.verifyReason='确认按钮未就绪，尚未点击'
   if(!btn){candidate=null;return}
   if(candidate!==btn){candidate=btn;readySince=this.seconds();return}
   if(this.seconds()-readySince<.16)return
   this.confirmNode=dialog
   receipt=''
   this.click(btn)
   this.confirmed=true
   this.verifyReason='确认点击已发出，弹窗仍在，请核对后再操作'
   this.say('已点击确认取消 · 等待弹窗关闭')
   return true
  })
  const loadBudget=this.timeout+Math.min(30,this.timeout*this.retries)
  await this.until((v,g)=>{
   checkFailure()
   if(g.dialogs.length){
    if(!g.dialogs[0].isSameNode(this.confirmNode))throw Error('出现第二个弹窗，未重复点击')
    return
   }
   return true
  },loadBudget)
  this.allowDialog=false
  // 抖音可能先清空 DOM，再异步挂载新列表。加载期间不滚动、不重复提交。
  this.verifyReason='喜欢列表重新加载超时'
  let loadingMessage=''
  await this.until(v=>{
   checkFailure()
   const message=receipt?'已收到取消成功提示 · 等待列表加载':'确认框已关闭 · 等待列表加载'
   if(loadingMessage!==message){loadingMessage=message;this.say(message)}
   if(v.busy||(!v.items.size&&!v.empty))return
   return true
  },loadBudget)
  this.verifyReason='确认框已关闭，等待抖音重置勾选'
  let overlapKey='',overlapSince,heldCount=0
  this.say('列表已加载 · 核对本批结果')
  await this.until((v,g)=>{
   checkFailure()
   const after=[...v.items.keys()]
   const missing=after.every(id=>!chosen.has(id))
   const reset=!v.selected.length&&(v.managing?v.total===0:!!v.enter||v.empty)
   if(!reset){overlapKey='';stableSince=resetAt=null;return}
   const now=this.seconds()
   resetAt??=now
   if(!missing||(!after.length&&!v.empty)||v.busy){
    stableSince=null
    const overlap=after.filter(id=>chosen.has(id)).length
    this.verifyReason=!missing?'本批仍有 '+overlap+' 条出现在列表，未重复提交':'列表更新尚未完成'
    // 仅在成功回执、新内容与稳定列表同时出现时隔离整批，不能据差值推算成功数。
    const fresh=after.some(id=>!chosen.has(id)&&!this.excluded(id))
    if(receipt&&fresh&&overlap>0&&overlap<n&&!v.busy&&!v.managing&&v.enter&&LikeDOM.atTop(v.list)&&this.remaining()>n){
     const kept=after.filter(id=>chosen.has(id))
     const ordered=kept.every((id,i)=>!i||ids.indexOf(kept[i-1])<ids.indexOf(id))
     const key=after.join(',')
     if(overlapKey!==key){overlapKey=key;overlapSince=now}
     if(ordered&&now-overlapSince>=Math.min(4,this.timeout)){
      heldCount=overlap
      return true
     }
    }else overlapKey=''
    // 仅补载一次并回到顶部，防止把滚离视区当作已移除。
    if(probeAt===null&&now-resetAt>=.8&&!v.busy&&!v.end){
     this.say('列表更新中 · 补载下一页')
     LikeDOM.scroll(v.list,'next');probeAt=now
    }else if(probeAt!==null&&now-probeAt>=.45&&!LikeDOM.atTop(v.list))LikeDOM.scroll(v.list,true)
    return
   }
   overlapKey=''
   if(!LikeDOM.atTop(v.list)){LikeDOM.scroll(v.list,true);stableSince=null;return}
   const shifted=anchors.length>=2&&anchors.every((id,i)=>after[i]===id)
   // 全选耗尽当前页且无回执时，要求管理退出、原编号全部消失、新列表头稳定。
   const replaced=prefix&&!anchors.length&&!v.managing&&!!v.enter&&after.length>=3&&
    after.slice(0,3).every(id=>!this.removed.has(id))
   if(!receipt&&!shifted&&!replaced){
    this.verifyReason='未收到成功提示，列表前移证据不足'
    stableSince=null;return
   }
   const signature=after.slice(0,3).join(',')+'|'+(receipt||'shift')
   if(previous!==signature){previous=signature;stableSince=null}
   stableSince??=now
   proof=receipt?'收到“'+receipt+'”且本批已移除':shifted?'整批编号消失，后续 '+anchors.length+' 条已按原顺序前移':'管理已退出，整批编号消失且新列表头稳定'
   return now-stableSince>=(receipt ? .65 : 1.35)
  },this.timeout+Math.min(3,this.timeout))
  this.check();checkFailure()
  if(heldCount){
   ids.forEach(id=>this.held.add(id))
   this.receiving=false;this.pending=0
   this.say('仍显示 '+heldCount+' 条，跳过本批 '+n+' 条，继续处理新作品','warn')
   return
  }
  this.record(ids,proof)
 }
 async run(){
  let scheduled
  const observer=new MutationObserver(records=>{
   if(this.receiving)this.capture(LikeDOM.newNotices(records))
   if(!scheduled&&this.wake&&!this.paused)scheduled=setTimeout(()=>{scheduled=null;this.wake?.()},80)
  })
  observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-selected','aria-checked','aria-disabled','hidden']})
  try{
   while(this.remaining()>0){
    this.round++;this.confirmed=false
    const ids=await this.prepare(Math.min(this.batch,100,this.remaining()))
    if(!ids.length&&this.dry){this.say('没有足够作品进行检测','warn');return}
    if(!ids.length){this.say(this.held.size?'其他作品已处理完':'列表已空',this.held.size?'warn':'ok');return}
    if(this.dry){
     await this.until(v=>{this.assertSelection(v,ids);this.click(v.exit);return true})
     await this.until(v=>!v.managing&&!!v.enter)
     this.say('通过 · 已验证 '+ids.length+' 条并退出，未取消喜欢','ok');return
    }
    await this.submit(ids)
    await this.interval()
   }
   this.say(this.held.size?'已达提交上限':'已达到目标',this.held.size?'warn':'ok')
  }catch(e){
   this.log('第 '+this.round+' 批 · '+this.state+' · 已加载 '+(this.loaded??0)+' · 已选 '+(this.selected??0)+' · 已发出确认点击 '+(this.confirmed?'是':'否'),'warn')
   this.say(e.message+(this.pending?(this.confirmed?' · '+this.pending+' 条待核实，勿重复提交':' · 未自动确认'):''),this.cancel?'warn':'err')
  }finally{
   this.remainingWait=null
   this.ended=this.freeze??performance.now();this.active=false;this.paused=false
   observer.disconnect();clearTimeout(scheduled)
  }
 }
}
