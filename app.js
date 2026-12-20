'use strict';
const $=s=>document.querySelector(s), app=$('#app'),modal=$('#modal'),base=location.origin+location.pathname;
const icons={
 plus:'M12 5v14M5 12h14', close:'M6 6l12 12M6 18L18 6',
 dice:'M3 7q0-4 4-4h10q4 0 4 4v10q0 4-4 4H7q-4 0-4-4z M7.5 7.5h.2M12 12h.2M16.5 16.5h.2M7.5 16.5h.2M16.5 7.5h.2',
 down:'M6 9l6 6 6-6',cal:'M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3ZM8 3v4M16 3v4M4 10h16M8 15h.2M12 15h.2',
 copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM15 5q0-2-2-2H5q-2 0-2 2v8q0 2 2 2',
 mail:'M3 6q0-1 1-1h16q1 0 1 1v12q0 1-1 1H4q-1 0-1-1ZM3 6l9 7 9-7',
 check:'M4 12l5 5L20 6',
 open:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 tree:'M12 2L5 11h3l-5 7h18l-5-7h3ZM12 19v3',
 gift:'M4 12v9h16v-9M2 8h20v4H2ZM12 8v13M12 8C1 8 5-4 12 8C19-4 23 8 12 8',
 star:'M12 2l3 6.6 7 1-5.2 5 1.3 7-6.1-3.5-6.1 3.5 1.3-7L2 9.6l7-1Z',
 snow:'M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M4 11l4-1-1-4M20 13l-4 1 1 4M4 13l4 1-1 4M20 11l-4-1 1-4'
}
const icon=(k,s=20)=>'<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='dice'?2.2:1.9)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
const token=i=>{const [k,b,c]=[['tree','#def0e3','#15705c'],['gift','#fbe4dd','#c73934'],['star','#fff0c8','#ae6404'],['snow','#dceef2','#307284']][i%4];return '<span class="token" style="background:'+b+';color:'+c+'">'+icon(k)+'</span>'}
const esc=s=>String(s).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';')
const clean=s=>s.normalize('NFC').replace(/[\u0000-\u001f\u200b\u202a-\u202e\u2066-\u2069]/g,'').trim().replace(/\s+/gu,' ')
const normalized=s=>clean(s).toLocaleLowerCase('ru').replace(/ё/g,'е')
let seed=334,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(let i=0;i<190;i++){const a=document.createElement(i<17?'b':'i'),w=i<17?rand()*13+6:rand()*3+.8;a.style.cssText='left:'+rand()*100+'%;top:'+rand()*100+'%;width:'+w+'px;height:'+w*(i<17?1.36:1)+'px;opacity:'+(rand()*.65+.26)+';animation-delay:-'+rand()*4+'s';$('#stars').append(a)}
let timer;
function toast(msg){clearTimeout(timer);$('#toast').textContent=msg;$('#toast').className='on';timer=setTimeout(()=>$('#toast').className='',2600)}
function showDialog(html){$('#dialogBody').innerHTML=html;modal.showModal();$('#close').onclick=()=>modal.close()}
$('#help').onclick=()=>showDialog('<h2>Как играть</h2><ol><li>Соберите от 3 до 100 человек. Добавьте себя, если участвуете. Тёзкам добавьте инициалы.</li><li>Создайте игру. Скопируйте общую ссылку и отправьте в чат команды.</li><li>Скопируйте код напротив каждого имени и отправьте этому человеку в личку.</li><li>Откройте общую ссылку, нажмите на свой подарок под ёлкой и вставьте свой код. Сохраните открытку.</li></ol><p>Все видят имена на подарках. Каждый код открывает одну коробку. Для повторного открытия нужен тот же код. У организатора есть все коды.</p><button id="close" class="primary">Понятно</button>')
modal.addEventListener('click',e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}})
function mount(html,focus=false){
 app.innerHTML=html
 if(focus){const h=app.querySelector('h2');h.tabIndex=-1;h.focus({preventScroll:true});if(app.getBoundingClientRect().top<0)app.scrollIntoView({block:'start'})}
}
const stamp=$('#stamp').innerHTML
function editor(focus=false){
 mount(stamp+'<h2>Кто участвует?</h2><p class="introtext">Добавьте от трёх имён или вставьте список столбиком. Вы получите одну ссылку для всей команды и личный код для каждого участника.</p><form id="form"><div id="names"></div><button id="add" type="button">'+icon('plus')+'Добавить участника</button><details><summary>'+icon('cal')+'Бюджет и дата обмена'+icon('down',18)+'</summary><div class="opts"><label>Бюджет на подарок<input id="money" placeholder="До 1 500 ₽" maxlength="40"></label><label>Дата обмена<input id="day" type="date" min="2000-01-01" max="2099-12-31"></label></div></details><div role="alert" class="error"></div><button type="submit" class="primary">'+icon('dice',23)+'Создать игру</button></form>',focus)
 const list=$('#names'), err=$('.error')
 function fields(){return [...list.querySelectorAll('input')]}
 function refresh(){fields().forEach((el,i)=>{el.setAttribute('aria-label','Участник '+(i+1));el.placeholder='Имя участника '+(i+1);el.nextElementSibling.setAttribute('aria-label','Удалить участника '+(i+1));el.nextElementSibling.style.display=list.children.length<=3&&!el.value?'none':'inline-flex'})}
 function add(v='',next=null){const row=document.createElement('div');row.className='name';row.innerHTML=token(list.children.length)+'<input autocomplete="off" maxlength="48"><button class="remove" type="button">'+icon('close',17)+'</button>';row.children[1].value=v;row.lastChild.onclick=()=>{err.textContent='';if(list.children.length<=3){row.children[1].value='';row.children[1].focus()}else row.remove();refresh()};list.insertBefore(row,next);return row.children[1]}
 for(let i=0;i<3;i++)add();refresh()
 const alert=(msg,el)=>{err.textContent=msg;if(el){el.focus();el.select()}}
 $('#add').onclick=()=>{if(list.children.length>=100){alert('В одной игре может быть до 100 участников.');return}let el=add();refresh();el.focus()}
 list.oninput=()=>{err.textContent='';refresh()}
 list.onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();let arr=fields(),i=arr.indexOf(e.target);if(arr[i+1])arr[i+1].focus();else if(i>=2&&arr.filter(f=>clean(f.value)).length>=3)$('#form').requestSubmit();else $('#add').click()}}
 list.onpaste=e=>{
 let text=e.clipboardData.getData('text')
 if(!/[\r\n;,\t]/.test(text)&&text.length<=48)return
 e.preventDefault()
 let parts=text.split(/[\r\n;,\t]+/).map(clean).filter(Boolean)
 if(!parts.length)return
 if(parts.some(n=>n.length>48))return alert('Сократите каждое имя до 48 знаков.')
 let arr=fields(),i=arr.indexOf(e.target)
 if(i<0)return
 let names=arr.map(f=>f.value)
 names.splice(i,1,...parts)
 while(names.length>3&&!names.at(-1))names.pop()
 if(names.length>100)return alert('В одной игре может быть до 100 участников.')
 list.replaceChildren();names.forEach(n=>add(n));refresh();err.textContent='';fields()[i+parts.length-1].focus()
 }
 $('#form').onsubmit=async e=>{
 e.preventDefault();const names=[],seen=new Set()
 for(const f of fields()){
 let name=clean(f.value);if(!name)continue
 if(seen.has(normalized(name)))return alert('Имя «'+name+'» повторяется. Добавьте фамилию или инициал.',f)
 seen.add(normalized(name));names.push(name)
 }
 if(names.length<3)return alert('Для жеребьёвки нужно хотя бы три разных имени.',fields().find(f=>!clean(f.value)))
 const money=clean($('#money').value),day=$('#day').value
 const submit=$('#form .primary')
 if(submit.disabled)return
 submit.disabled=true;submit.textContent='Создаём игру…'
 try{
  await startHost(names,money,day)
 }catch(ex){alert(ex.message);submit.disabled=false;submit.textContent='Создать игру'}
 }
}
let stampPage=0
function draw(n){
 const a=new Uint32Array(1)
 function random(m){
  const limit=4294967296-4294967296%m
  do{crypto.getRandomValues(a)}while(a[0]>=limit)
  return a[0]%m
 }
 const ids=Array.from({length:n},(_,i)=>i)
 do{
  for(let i=n-1;i>0;i--){
   const j=random(i+1)
   ;[ids[i],ids[j]]=[ids[j],ids[i]]
  }
 }while(ids.some((v,i)=>v===i))
 return ids
}
const hostKey='santa-xb-private-v2'
let temporary
const utf8=new TextEncoder()
const b64=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
const from64=value=>Uint8Array.from(atob(value.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
const settings=(iv,meta,i)=>({name:'AES-GCM',iv,additionalData:utf8.encode('santa3:'+meta+':'+i)})
const gameKey=bytes=>crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['encrypt','decrypt'])
async function sealGame({names,money,day,ids}){
 const meta=await pack(JSON.stringify([names,money,day]))
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const boxes=new Uint8Array(12+names.length*17)
 boxes.set(iv)
 const codes=[]
 for(const [i,to] of ids.entries()){
  // Each key is freshly generated for a single box and used for exactly one encryption.
  const bytes=crypto.getRandomValues(new Uint8Array(16))
  const key=await gameKey(bytes)
  const cipher=await crypto.subtle.encrypt(settings(iv,meta,i),key,Uint8Array.of(to))
  boxes.set(new Uint8Array(cipher),12+17*i)
  codes.push(b64(bytes))
 }
 return {id:crypto.randomUUID(),names,money,day,codes,copied:[],room:meta+'.'+b64(boxes)+'x'}
}
async function startHost(names,money,day){
 const host=await sealGame({names,money,day,ids:draw(names.length)})
 saveHost(host)
 location.hash='host='+host.id
}
async function unlock(g,i,code){
 const bytes=from64(code)
 if(bytes.length!==16||b64(bytes)!==code)throw Error()
 const key=await gameKey(bytes)
 const v=await crypto.subtle.decrypt(settings(g.boxes.slice(0,12),g.meta,i),key,g.boxes.slice(12+i*17,29+i*17))
 const to=new Uint8Array(v)[0]
 if(to===i||to>=g.names.length)throw Error()
 return g.names[to]
}
function saveHost(host){
 temporary=host
 try{localStorage.setItem(hostKey+':'+host.id,JSON.stringify(host));localStorage.setItem(hostKey,host.id);return true}catch{return false}
}
function getHost(id){
 if(!/^[a-f0-9-]{36}$/.test(id))return
 if(temporary?.id===id)return temporary
 try{return JSON.parse(localStorage.getItem(hostKey+':'+id))}catch{}
}
// Each fragment carries only one assignment. No shared random seed or table of pairs.
async function invitation(host,i){
 const text=JSON.stringify([host.names,i,host.ids[i],host.money,host.day])
 return pack(text)
}
async function pack(text){
 let bytes=utf8.encode(text),v='a'
 if(bytes.length>560&&window.CompressionStream&&window.DecompressionStream){
  try{
   const stream=new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))
   const z=new Uint8Array(await new Response(stream).arrayBuffer())
   if(z.length<bytes.length){bytes=z;v='z'}
  }catch{}
 }
 return v+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
}
async function readRoom(room,old=false,coded=false){
 const bad=()=>{throw Error('Попросите организатора прислать ссылку целиком.')}
 let boxes,meta
 if(coded){
  if(!/^[az][a-zA-Z0-9_-]{1,40000}\.[a-zA-Z0-9_-]{1,2300}x$/.test(room))bad()
  const parts=room.split('.')
  meta=room=parts[0]
  boxes=from64(parts[1].slice(0,-1))
 }
 if(!/^[az][a-zA-Z0-9_-]{1,40000}$/.test(room))bad()
 let bytes=Uint8Array.from(atob(room.slice(1).replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 if(room[0]==='z'){
  if(!window.DecompressionStream)throw Error('Откройте ссылку в обновлённом браузере.')
  const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader()
  const buf=new Uint8Array(30000)
  let len=0
  while(true){
   const {value,done}=await reader.read()
   if(done)break
   if(len+value.length>buf.length){await reader.cancel();bad()}
   buf.set(value,len);len+=value.length
  }
  bytes=buf.subarray(0,len)
 }
 const fields=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
 if(!Array.isArray(fields)||fields.length!==(coded?3:old?4:5))bad()
 const [names,me,to,money,day]=coded?[fields[0],null,null,fields[1],fields[2]]:old?[fields[0],null,null,fields[2],fields[3]]:fields
 if(!Array.isArray(names)||names.length<3||names.length>100||names.some(n=>typeof n!=='string'||!clean(n)||n.length>48)||new Set(names.map(normalized)).size!==names.length)bad()
 if(!coded&&!old&&(me===to||[me,to].some(v=>!Number.isInteger(v)||v<0||v>=names.length)))bad()
 if(typeof money!=='string'||money.length>40||typeof day!=='string'||day&&(!/^20[0-9]{2}-[0-9]{2}-[0-9]{2}$/.test(day)||isNaN(Date.parse(day))))bad()
 if(coded){
  if(boxes.length!==12+names.length*17)bad()
  return {names,boxes,meta,money,day}
 }
 return {names,me,who:names[to],money,day}
}
const dateStr=d=>d?new Date(d+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}):''
const extra=g=>'<div class="facts">'+(g.money?'<span>Бюджет — <strong>'+esc(g.money)+'</strong></span>':'')+(g.day?'<span>Обмен — <strong>'+dateStr(g.day)+'</strong></span>':'')+'</div>'
function codesPanel(host){
 const {names,codes,copied}=host
 const url=base+'?v=3#tree='+host.room
 mount(stamp+'<h2>Всё готово!</h2><p class="introtext">Отправьте в общий чат только ссылку. Коды разошлите каждому лично.</p>'+extra(host)+'<button id="common" class="primary">'+icon('copy',19)+'Скопировать ссылку для чата</button>'+(url.length>2000?'<p class="small">Ссылка длинная. Если мессенджер её обрежет, передайте её целиком текстовым файлом.</p>':'')+'<div class="progress" role="status"></div><div id="links"></div><p class="small" id="keep">Коды хранятся в этом браузере. Сохраните свой код для повторного открытия подарка.</p><button class="sub" id="new">Новая игра</button>',true)
 $('#new').onclick=()=>location.hash=''
 function status(){$('.progress').textContent='Личные коды · скопировано '+copied.length+' из '+names.length}
 status()
 function storageWarning(){$('#keep').textContent='Сохраните коды до закрытия страницы. Браузер не смог запомнить эту игру.'}
 try{if(!localStorage.getItem(hostKey+':'+host.id))storageWarning()}catch{storageWarning()}
 async function copy(value,title,msg,done){
  const page=stampPage
  try{await navigator.clipboard.writeText(value)}
  catch{
   if(page!==stampPage)return
   showDialog('<h2>'+esc(title)+'</h2><p>Выделите и скопируйте текст.</p><textarea id="manual" readonly aria-label="Скопировать"></textarea><button class="primary" id="close">Готово</button>')
   $('#manual').value=value;$('#manual').select()
   $('#manual').oncopy=()=>{if(page===stampPage)done()}
   return
  }
  if(page===stampPage){done();toast(msg)}
 }
 $('#common').onclick=()=>copy(url,'Ссылка для чата','Общая ссылка скопирована',()=>{$('#common').innerHTML=icon('check')+'Скопировать ссылку ещё раз'})
 const list=$('#links')
 names.forEach((name,i)=>{
  const row=document.createElement('div')
  row.className='row'
  row.innerHTML=token(i)+'<strong>'+esc(name)+'</strong><button type="button"></button>'
  const btn=row.querySelector('button')
  btn.setAttribute('aria-label','Скопировать код для участника '+name)
  function label(){
   const done=copied.includes(i)
   row.classList.toggle('done',done)
   btn.innerHTML=done?icon('check',16)+' Код ещё раз':icon('copy',16)+' Копировать код'
  }
  label()
  btn.onclick=()=>copy(codes[i],'Личный код · '+name,'Код скопирован · '+name,()=>{
   if(!copied.includes(i)){copied.push(i);if(!saveHost(host))storageWarning()}
   label();status()
  })
  list.append(row)
 })
}
function askCode(g,i,btn){
 const page=stampPage
 showDialog('<div class="choose"><div class="mini">'+parcel(i)+'</div><h2>'+esc(g.names[i])+'</h2><p>Вставьте личный код, который вам прислал организатор.</p><form id="codeForm"><input id="giftCode" aria-label="Личный код" placeholder="Личный код" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="64" required><div class="error" role="alert"></div><button class="primary">'+icon('gift')+'Открыть подарок</button></form><button class="sub" id="close">Назад к ёлке</button></div>')
 const input=$('#giftCode'),form=$('#codeForm'),submit=form.querySelector('button'),err=form.querySelector('.error')
 input.focus()
 input.oninput=()=>err.textContent=''
 modal.addEventListener('close',()=>{input.value='';form.reset()},{once:true})
 form.onsubmit=async e=>{
  e.preventDefault()
  if(submit.disabled)return
  submit.disabled=true
  let who
  try{who=await unlock(g,i,input.value.trim())}
  catch{
   err.textContent='Код не подошёл. Проверьте имя на подарке и скопируйте код целиком.'
   submit.disabled=false;input.select();return
  }
  if(page!==stampPage||!modal.open||input!==$('#giftCode'))return
  modal.close()
  await unbox(g,i,btn,who)
 }
}
async function manager(host){
 if(host.codes)return codesPanel(host)
 const page=stampPage
 const {names,copied}=host
 mount(stamp+'<h2>Личные ссылки</h2><p class="introtext">Скопируйте ссылку рядом с именем и отправьте её этому человеку в личку. Не отправляйте ссылки в общий чат.</p>'+extra(host)+'<div class="progress" role="status"></div><div id="links"></div><p class="small" id="keep">Список доступен только в этом браузере. Любой, у кого есть личная ссылка, может открыть этот подарок.</p><button class="sub" id="new">Новая игра</button>',true)
 $('#new').onclick=()=>location.hash=''
 $('#links').insertAdjacentHTML('beforebegin','<button class="primary" id="convert">Общая ссылка и личные коды</button><p class="small">Пары сохранятся. Прежние личные ссылки продолжат работать.</p>')
 $('#convert').onclick=async e=>{
  const btn=e.currentTarget
  btn.disabled=true
  try{
   const next=await sealGame(host)
   if(page!==stampPage)return
   next.id=host.id
   saveHost(next)
   stampPage++
   codesPanel(next)
  }catch{btn.disabled=false;toast('Не удалось создать коды. Попробуйте ещё раз.')}
 }
 const list=$('#links')
 function progress(){$('.progress').textContent='Скопировано '+copied.length+' из '+names.length}
 progress()
 try{if(!localStorage.getItem(hostKey+':'+host.id))throw Error()}catch{$('#keep').textContent='Хранилище недоступно. Разошлите ссылки до закрытия страницы.'}
 for(const [i,name] of names.entries()){
  const row=document.createElement('div')
  row.className='row'
  row.innerHTML=token(i)+'<strong>'+esc(name)+'</strong><button disabled type="button">Готовим…</button>'
  const btn=row.querySelector('button')
  btn.setAttribute('aria-label','Скопировать ссылку для участника '+name)
  list.append(row)
  function label(){
   const done=copied.includes(i)
   row.classList.toggle('done',done)
   btn.innerHTML=done?icon('check',16)+' Ещё раз':icon('copy',16)+' Копировать'
  }
  const link=base+'?v=2#gift='+await invitation(host,i)
  if(page!==stampPage)return
  label();btn.disabled=false
  btn.onclick=async()=>{
   try{await navigator.clipboard.writeText(link)}
   catch{
    if(page!==stampPage)return
    showDialog('<h2>Личная ссылка</h2><p>Скопируйте ссылку для участника <b>'+esc(name)+'</b>.</p><textarea readonly aria-label="Ссылка"></textarea><button class="primary" id="close">Готово</button>')
    $('textarea').value=link;$('textarea').select()
    return
   }
   if(page!==stampPage)return
   if(!copied.includes(i)){copied.push(i);saveHost(host)}
   progress();label();toast('Ссылка скопирована · '+name)
  }
 }
}
function parcel(i){
 const cell=[0,1,4,3,2,5][i%6]
 return '<span class="parcel" aria-hidden="true" style="background-position:'+((cell%3)*50)+'% '+(cell<3?0:100)+'%"></span>'
}
function lobby(g){
 stampPage++
 const n=g.names.length
 const query=n>8?'<div class="lookup"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg><input type="search" placeholder="Найти своё имя" aria-label="Найти своё имя" id="find" autocomplete="off"></div>':''
 app.innerHTML='<div class="setting"><h2>Тайный <em>Санта</em></h2><p>'+(g.boxes?'Выберите своё имя и введите личный код':'Ваш подарок — первый под ёлкой')+'</p></div>'+
 '<div class="floor">'+query+'<div class="presents" data-count="'+n+'"></div><p id="none" hidden>Такого имени нет. Проверьте написание.</p>'+
 '<div class="bottom">'+
 (g.money||g.day?'<button id="info">'+icon('cal',17)+'Условия</button>':'')+'<button id="new">Новая игра</button></div></div>'
 $('#new').onclick=()=>{location.hash=''}
 if($('#info'))$('#info').onclick=()=>showDialog('<h2>Обмен подарками</h2>'+extra(g)+'<button id="close" class="primary">Понятно</button>')
 const stack=$('.presents')
 const items=g.names.map((name,i)=>{
 const p={name},mine=i===g.me
 const b=document.createElement('button')
 b.className='parcelBtn'+(p.name.length>11||p.name.split(' ').some(x=>x.length>8)?' wide':'')+(p.name.length>28?' long':'')
 b.disabled=!mine&&!g.boxes
 b.setAttribute('aria-label',name+(g.boxes?' · ввести код':mine?' · открыть мой подарок':' · закрыто'))
 b.classList.add(g.boxes?'sealed':mine?'mine':'locked')
 b.style.setProperty('--tilt',[-4,3,-2,4,1,-3][i%6]+'deg')
 b.style.setProperty('--size',[.96,1,.92,1,.97,.94][i%6])
 b.innerHTML=parcel(i)+'<span class="tag">'+esc(p.name)+'</span>'
 if(mine){
  b.insertAdjacentHTML('beforeend','<span class="seal">Вам</span>')
  b.onclick=()=>unbox(g,i,b)
  stack.prepend(b)
 }else{
  b.insertAdjacentHTML('beforeend','<span class="seal" aria-hidden="true"><svg width="14" height="16" viewBox="0 0 16 18" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="7" width="12" height="10" rx="2"/><path d="M4 7V5a4 4 0 0 1 8 0v2M8 11v2"/></svg></span>')
  if(g.boxes)b.onclick=()=>askCode(g,i,b)
  stack.append(b)
 }
 return b
 })
 if($('#find'))$('#find').oninput=e=>{
 const x=normalized(e.target.value)
 items.forEach((b,i)=>b.hidden=!normalized(g.names[i]).includes(x))
 $('#none').hidden=items.some(b=>!b.hidden)
 }
}
async function unbox(g,i,btn,who){
 if((g.boxes?!who:i!==g.me)||app.hasAttribute('aria-busy'))return
 const serial=stampPage
 app.setAttribute('aria-busy','true')
 btn.classList.add('lifting','magical')
 await new Promise(r=>setTimeout(r,matchMedia('(prefers-reduced-motion: reduce)').matches?0:580))
 btn.classList.remove('lifting','magical')
 if(serial!==stampPage)return
 if(modal.open)modal.close()
 app.removeAttribute('aria-busy')
 reveal(g,i,who||g.who)
}
function reveal(g,i,who){
 const name=g.names[i]
 modal.classList.add('secret')
 showDialog('<div class="letter"><div class="mini">'+parcel(i)+'</div><h2>'+esc(name)+', вы Тайный Санта!</h2><p class="big">Ваш подарок получит</p><div class="who">'+esc(who)+'</div>'+extra(g)+'<p class="small">Сохраните открытку и держите имя в секрете до обмена подарками.</p><button class="primary" id="card">Сохранить открытку</button><button class="sub" id="close">Скрыть и вернуться к ёлке</button></div>')
 modal.addEventListener('close',()=>{modal.classList.remove('secret');if($('#card'))$('#dialogBody').replaceChildren()},{once:true})
 $('#card').onclick=()=>postcard(g,name,who).catch(()=>toast('Не удалось скачать открытку. Сделайте скриншот.'))
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 for(let n=0;n<62;n++){
 const c=document.createElement('i');c.className='confetti'
 c.style.background=['#f9be48','#dc313a','#009677','#ffd9ad'][n%4]
 modal.append(c)
 const x=(Math.random()-.5)*600
 const anim=c.animate([{transform:'translate(0,0)'},{transform:'translate('+x*.7+'px,-'+(70+Math.random()*190)+'px) rotate(195deg)',offset:.38},{transform:'translate('+x+'px,400px) rotate(590deg)',opacity:0}],{duration:900+Math.random()*800,easing:'ease-out'})
 anim.onfinish=()=>c.remove()
 }}
}
async function postcard(g,name,who){
 await document.fonts.ready
 const cv=document.createElement('canvas');cv.width=1080;cv.height=1320;const c=cv.getContext('2d')
 const img=new Image()
 img.src='hearth-m.webp'
 await img.decode()
 c.drawImage(img,0,290,941,1149,0,0,1080,1320)
 const shade=c.createLinearGradient(0,0,0,1320)
 shade.addColorStop(0,'#1c0c0766');shade.addColorStop(.33,'#25090300');shade.addColorStop(.5,'#2509036b');shade.addColorStop(.65,'#250903eb');shade.addColorStop(1,'#250903ff')
 c.fillStyle=shade;c.fillRect(0,0,1080,1320);c.textAlign='center'
 c.strokeStyle='#ffdc9588';c.lineWidth=2;c.strokeRect(22,22,1036,1276)
 function line(t,y,size,font='Golos',color='#fff7e2'){
 do{c.font='700 '+size--+'px '+font}while(c.measureText(t).width>954&&size>18)
 c.fillStyle=color;c.fillText(t,540,y,960)
 }
 line('Тайный Санта',700,88,'Book','#ffe3a2')
 line(name+', ваш подарок получит',798,47)
 line(who,923,108,'Book','#ffe1a0')
 if(g.money)line('Бюджет — '+g.money,1010,38)
 if(g.day)line('Обмен — '+dateStr(g.day),1071,38)
 line('До встречи у ёлки!',1171,37,'Golos','#ffe1a0')
 line('Ксения Баранова',1240,30)
 const a=document.createElement('a');a.href=cv.toDataURL();a.download='Тайный-Санта.png';a.click()
}
async function route(){
 const page=++stampPage;modal.close()
 const hash=location.hash
 const coded=hash.startsWith('#tree=')
 const team=coded||hash.startsWith('#gift=')
 document.body.classList.toggle('team',team)
 app.removeAttribute('aria-busy')
 window.scrollTo(0,0)
 if(!hash){
  editor()
  try{
   const id=localStorage.getItem(hostKey)
   if(id&&getHost(id)){
    app.insertAdjacentHTML('beforeend','<button id="recent" class="sub">Вернуться к моей игре</button>')
    $('#recent').onclick=()=>location.hash='host='+id
   }
  }catch{}
  return
 }
 function message(title,text){
  document.body.classList.remove('team')
  mount('<h2>'+title+'</h2><p>'+text+'</p><button id="first" class="primary">Создать новую игру</button>')
  $('#first').onclick=()=>location.hash=''
 }
 try{
  if(hash.startsWith('#host=')){
   const host=getHost(hash.slice(6))
   if(!host)return message('Список хранится у организатора','Если вы участник, попросите ссылку для чата и свой код. Если вы организатор, откройте список в браузере, где создавали игру.')
   return await manager(host)
  }
  if(hash.startsWith('#team=')){
   const g=await readRoom(hash.slice(6),true)
   if(page!==stampPage)return
   message('Это старая общая ссылка','Попросите организатора провести новую жеребьёвку и прислать вам новый код. Старая ссылка содержит все прежние пары.')
   let owner=false
   try{owner=localStorage.getItem('santa-xb-pages-v1')===hash.slice(6)}catch{}
   if(owner){
    $('#first').textContent='Новая жеребьёвка с теми же именами'
    $('#first').onclick=()=>startHost(g.names,g.money,g.day)
   }
   return
  }
  if(!team)throw Error()
  app.innerHTML='<div class="awaitRoom">Зажигаем огоньки…</div>'
  const g=await readRoom(hash.slice(6),false,coded)
  if(page===stampPage)lobby(g)
 }catch(e){
  if(page!==stampPage)return
  message('Игра недоступна',e.message.startsWith("Откройте ссылку")?esc(e.message):"Попросите организатора прислать ссылку целиком.")
 }
}
const decor=document.createElement('div')
decor.className='chalet'
decor.setAttribute('aria-hidden','true')
document.body.prepend(decor)
for(let i=0;i<55;i++){
 const l=document.createElement('i'),y=rand(),x=.5+(rand()-.5)*(.045+.34*y)
 l.style.cssText='left:'+x*100+'%;top:'+(10+56*y)+'%;--mobx:'+(50+(x-.5)*193)+'%;--moby:'+(29+32*y)+'%;animation-delay:-'+rand()*4+'s;animation-duration:'+(2+rand()*2)+'s'
 decor.append(l)
}
window.addEventListener('hashchange',route)
route()
