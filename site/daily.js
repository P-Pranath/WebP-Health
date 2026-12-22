const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const shift=(s,n)=>{let d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return iso(d)}
const weekday=s=>(new Date(s+'T12:00').getDay()+6)%7
let db=JSON.parse(localStorage.dailyRecords||'{}'),nowDay=iso(new Date()),selected=nowDay
function persist(){localStorage.dailyRecords=JSON.stringify(db);retryAfter=0;checkBackup()}
function entry(){return db[selected]??={}}
function changeDay(s){
 selected=dayPick.value=s
 let index=weekday(s),start=shift(s,-index),r=db[s]||{},day=days[index]
 week.replaceChildren()
 let visits=0
 days.forEach(([name],i)=>{
 let date=shift(start,i),btn=document.createElement('button')
 if(db[date]?.gym==='Attended')visits++
 btn.innerHTML=name.slice(0,3)+'<br><b>'+date.slice(-2)+'</b>'
 btn.className=date===s?'active':''
 btn.onclick=()=>changeDay(date);week.append(btn)
 })
 let done=r.done||[]
 recipes.replaceChildren()
 guide[index].forEach(([title,steps],i)=>{
  let card=document.createElement('details')
  card.open=i===0
  card.innerHTML='<summary><div><small>'+['Breakfast','Lunch','Dinner'][i]+'</small>'+title.split(' (')[0]+'</div></summary><article>'+steps+'</article>'
  recipes.append(card)
 })
 daily.innerHTML=`<div><small>DAILY PLAN &nbsp; / &nbsp; ${new Date(s+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long'})}</small><h1>${day[0]}</h1><div class="numbers">${Number.isFinite(day[7])?'<div><b>'+day[7]+'</b> kcal</div><div><b>'+day[8]+' g</b> protein</div>':'<div>Sample meal plan</div>'}</div></div>
 <div class="orbit"><svg viewBox="0 0 180 180" aria-hidden="true"><circle cx="90" cy="90" r="72" stroke="#ffffff38"/><circle cx="90" cy="90" r="72" pathLength="100" stroke="#ffcf80" stroke-dasharray="${done.length*20} 100" transform="rotate(-90 90 90)"/></svg><div class="spinner" aria-hidden="true"><svg viewBox="0 0 180 180"><circle cx="90" cy="90" r="85" stroke="#ffffff99" stroke-dasharray="1 6" style="stroke-width:2"/><circle cx="90" cy="5" r="6" fill="white"/></svg></div><b>${done.length} / 5</b>meals</div>`
 meals.replaceChildren()
 ;[2,0,1,3,4].forEach(i=>{
 const title=['Breakfast','Lunch','Pre-workout','Evening snack','Dinner'][i]
 let [dish,...parts]=day[i+2].split('\n'),l=document.createElement('label')
 if(dish.startsWith('•')){parts.unshift(dish);dish=i===2?'Pre-workout shake':'Snack'}
 l.innerHTML='<input type=checkbox><small>'+title+'</small><b>'+dish.replace(/:$/,'')+'</b>'+parts.map(x=>'<div>'+x.replace(/^• /,'')+'</div>').join('')
 let box=l.firstChild;box.checked=done.includes(i)
 if(i===2)l.insertAdjacentHTML('beforeend','<small class="hint">Checking this logs a gym visit.</small>')
 box.onchange=()=>{
  const log=entry()
  log.done=box.checked?[...done,i]:done.filter(x=>x!==i)
  if(i===2 && box.checked){log.beforeGym=log.gym||'Unlogged';log.gym='Attended'}
  if(i===2 && !box.checked && ['Unlogged','Attended','Rest day','Missed'].includes(log.beforeGym)){
   log.gym=log.beforeGym
   delete log.beforeGym
  }
  persist();changeDay(s)
 }
 meals.append(l)
 })
 workout.value=r.workout||''
 attendance.value=r.gym||'Unlogged';saved.textContent=''
 recordDate.textContent=day[0]+' · '+s
 const month=s.slice(0,7)
 const monthly=new Map()
 for(const date of Object.keys(db).sort())if(db[date].kg)monthly.set(date.slice(0,7),date)
 const name=m=>new Date(m+'-01T12:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'})
 const current=monthly.get(month)
 monthLabel.textContent=name(month)+' · kg'
 kg.value=current?db[current].kg:''
 weightBtn.textContent=current?'Update monthly weight':'Save monthly weight'
 weightMsg.textContent=''
 weightList.replaceChildren()
 for(const [m,date] of [...monthly].reverse()){
  const b=document.createElement('button')
  b.textContent=name(m)+' · '+db[date].kg+' kg'
  b.onclick=()=>changeDay(date);weightList.append(b)
 }
 if(!monthly.size)weightList.textContent='No monthly entries yet.'
 
 weigh.onsubmit=e=>{
  e.preventDefault()
  for(const date of Object.keys(db))if(date.startsWith(month))delete db[date].kg
  ;(db[current||s]??={}).kg=kg.valueAsNumber
  persist();changeDay(s);weightMsg.textContent='Saved ✓'
 }
 const bars=days.map(([name],i)=>{
  const date=shift(start,i),gym=db[date]?.gym||'Unlogged'
  return `<div class="${gym==='Attended'?'hit':''}" title="${name} / ${gym}"><i></i>${name[0]}</div>`
 }).join('')
 stats.innerHTML=`<section class="fitness"><div><small>Week of ${new Date(start+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</small><h1>${visits} gym visit${visits===1?'':'s'}</h1></div><div class="bars">${bars}</div></section>`
 renderHistory()
}

function groupDates(dates,key){
 const groups=new Map()
 for(const date of dates){
  const id=key(date)
  if(!groups.has(id))groups.set(id,[])
  groups.get(id).push(date)
 }
 return groups
}
function historyCounts(dates){
 const visits=dates.filter(d=>db[d].gym==='Attended').length
 const workouts=dates.filter(d=>db[d].workout).length
 return visits+' visit'+(visits===1?'':'s')+' · '+workouts+' workout'+(workouts===1?'':'s')
}
function renderHistory(){
 const expanded=new Set([...historyList.querySelectorAll('details[open]')].map(el=>el.dataset.start))
 const dates=Object.keys(db).filter(d=>db[d].workout||(db[d].gym&&db[d].gym!=='Unlogged')).sort().reverse()
 historyList.replaceChildren()
 if(!dates.length)historyList.textContent='No gym or workout entries yet.'
 renderPeriods(historyList,dates,4,expanded)
}
function renderPeriods(parent,dates,length,expanded){
 for(const [id,entries] of groupDates(dates,d=>d.slice(0,length))){
  const year=length===4
  const fill=target=>year?renderPeriods(target,entries,7,expanded):renderWeeks(target,entries,id,expanded)
  if(id>=nowDay.slice(0,length)){
   fill(parent)
   continue
  }
  const period=document.createElement('details')
  period.className=year?'historyYear':'historyMonth'
  period.dataset.start=id
  const heading=document.createElement('summary')
  heading.innerHTML='<span><b></b><span class="weekCounts"></span></span>'
  heading.querySelector('b').textContent=year?id:new Date(id+'-01T12:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'})
  heading.querySelector('.weekCounts').textContent=historyCounts(entries)
  period.append(heading)
  // Build older months and weeks only when requested.
  period.ontoggle=()=>{
   if(period.open&&period.childElementCount===1)fill(period)
  }
  if(expanded.has(id)){
   fill(period)
   period.open=true
  }
  parent.append(period)
 }
}
function renderWeeks(parent,entries,month,expanded){
 const thisWeek=shift(nowDay,-weekday(nowDay))
 const fmt=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short'})
 for(const [start,dates] of groupDates(entries,d=>shift(d,-weekday(d)))){
  const past=start<thisWeek||month<nowDay.slice(0,7)
  const group=document.createElement(past?'details':'div')
  group.className='historyWeek'
  const heading=document.createElement(past?'summary':'h3')
  if(past){
   group.dataset.start=month+'/'+start
   group.open=expanded.has(group.dataset.start)
  }
  const first=start.startsWith(month)?start:month+'-01'
  const end=shift(start,6)
  const last=end.startsWith(month)?end:shift(end,-Number(end.slice(-2)))
  const range=fmt.formatRange(new Date(first+'T12:00'),new Date(last+'T12:00'))
  heading.innerHTML='<span><b></b><span class="weekCounts"></span></span><span class="weekStrip" aria-hidden="true"></span>'
  heading.querySelector('b').textContent=!past&&start===thisWeek?'This week':range
  heading.querySelector('.weekCounts').textContent=historyCounts(dates)
  const strip=heading.querySelector('.weekStrip')
  days.forEach(([name],i)=>{
   const d=shift(start,i),dot=document.createElement('span')
   dot.textContent=name[0]
   if(!d.startsWith(month))dot.className='outside'
   else if(db[d]?.gym==='Attended')dot.className='visited'
   else if(dates.includes(d))dot.className='logged'
   strip.append(dot)
  })
  group.append(heading)
  for(const date of dates){
   const {gym,workout}=db[date]
   const b=document.createElement('button')
   const label=new Date(date+'T12:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})
   b.innerHTML='<span class="entryDate"></span><span class="entryText"></span>'
   b.firstChild.textContent=label
   b.lastChild.textContent=[gym!=='Unlogged'&&gym,workout].filter(Boolean).join(' · ')
   if(date===selected)b.setAttribute('aria-current','date')
   b.onclick=()=>{changeDay(date);record.scrollIntoView({block:'center'})}
   group.append(b)
  }
  parent.append(group)
 }
}
record.onsubmit=e=>{
 e.preventDefault()
 const log=entry()
 if(attendance.value!==(log.gym||'Unlogged')){
  delete log.beforeGym
  log.gym=attendance.value
 }
 if(workout.value.trim())log.workout=workout.value.trim()
 else delete log.workout
 persist();changeDay(selected);saved.textContent='Saved ✓'
}
dayPick.onchange=()=>changeDay(dayPick.value||nowDay)
todayBtn.onclick=()=>changeDay(iso(new Date()))
const scrollPositions=[0,0,0]
let currentTab=0
Array.from(tabs.children).forEach((btn,i)=>{
 btn.setAttribute('aria-pressed',i===0)
 btn.onclick=()=>{
  const repeat=i===currentTab
  scrollPositions[currentTab]=window.scrollY
  currentTab=i
  notice.hidden=true
  for(const b of tabs.children){
   b.classList.toggle('active',b===btn)
   b.setAttribute('aria-pressed',b===btn)
  }
  shopping.hidden=i!==2;dayView.hidden=i===2;menuView.hidden=i!==0;logs.hidden=i!==1
  window.scrollTo(0,repeat?0:scrollPositions[i])
 }
})
backup.onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({records:db})],{type:'application/json'}));a.download='WebP Health-'+nowDay+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
restore.onchange=async()=>{
 try{
 let records=JSON.parse(await restore.files[0].text()).records
 for(let [date,r] of Object.entries(records)){
 if(r?.workout!==undefined&&(typeof r.workout!=='string'||r.workout.length>workout.maxLength))throw Error()
 if(!/^\d{4}-\d\d-\d\d$/.test(date)||shift(date,0)!==date||!r||typeof r!=='object'||Array.isArray(r)||r.kg!=null&&!(Number.isFinite(r.kg)&&r.kg>0&&r.kg<=999)||!['Attended','Rest day','Missed','Unlogged',undefined].includes(r.gym)||!(r.done??[]).every(i=>Number.isInteger(i)&&i>=0&&i<5))throw Error()
 }
 if(confirm('Replace matching dates with backup entries?')){Object.assign(db,records);persist();changeDay(selected)}
 }catch{alert('Could not restore this backup.')}
 restore.value=''
}
changeDay(selected);render()
let checking=false,backedUpMonth='',retryAfter=0
async function checkBackup(){
 const month=new Date(Date.now()+330*60000).toISOString().slice(0,7)
 if(document.hidden||checking||month===backedUpMonth||Date.now()<retryAfter)return
 checking=true
 const status=document.getElementById('cloudStatus')
 try{
  localStorage.healthBackupDevice ||= crypto.randomUUID()
  const url='/api/backups?device='+encodeURIComponent(localStorage.healthBackupDevice)
  async function request(options){
   const response=await fetch(url,options)
   if(!response.ok)throw new Error(String(response.status))
   return response.json()
  }
  let list=await request()
  const savedHere=()=>list.results.some(row=>row.own&&row.month===list.month)
  if(!savedHere()&&Object.keys(db).length){
   list=await request({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({records:db})})
  }
  const files=document.getElementById('cloudFiles')
  files.replaceChildren()
  for(const row of list.results){
   const link=document.getElementById('backupRow').content.firstElementChild.cloneNode(true)
   link.href='/api/backups?id='+row.id
   const title=new Date(row.month+'-01T00:00:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'})
   const savedAt=new Date(row.saved.replace(' ','T')+'Z').toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
   const info=savedAt+' · '+(row.own?'This browser':'Other browser')
   link.querySelector('b').textContent=title
   link.querySelector('small').textContent=info
   link.setAttribute('aria-label','Download '+title+' backup, '+info)
   files.append(link)
  }
  if(!list.results.length)files.textContent='No backups yet.'
  if(savedHere()){
   backedUpMonth=list.month
   status.textContent='Monthly backup saved for '+list.month+' from this browser.'
  }else{
   status.textContent='The first saved record will start monthly backups.'
   retryAfter=Date.now()+300000
  }
 }catch(error){
  status.textContent=error.message==='401'?'Reload and sign in to check backups.':'Monthly backup unavailable. Export a copy while we retry.'
  retryAfter=Date.now()+300000
 }finally{checking=false}
}
checkBackup()
window.addEventListener('online',()=>{retryAfter=0;checkBackup()})
function refreshDay(){
 checkBackup()
 const today=iso(new Date())
 if(today===nowDay)return
 const followToday=selected===nowDay
 nowDay=today
 if(followToday)changeDay(today)
 else renderHistory()
 render()
}
setInterval(refreshDay,30000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDay()})

if('serviceWorker' in navigator)navigator.serviceWorker.getRegistrations().then(rs=>rs.forEach(r=>r.update().catch(()=>{})))
