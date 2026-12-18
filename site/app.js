let undoTimeout
function offerUndo(name,box){
 clearTimeout(undoTimeout)
 const checked=box.checked
 noticeText.textContent=name+(checked?' picked up':' unchecked')
 notice.hidden=false
 undoBtn.onclick=()=>{
  if(box.isConnected){box.checked=!checked;box.onchange(false)}
  notice.hidden=true
 }
 undoTimeout=setTimeout(()=>notice.hidden=true,5000)
}
const aisles=[
 ['Chilled foods',[1,2,3]],
 ['Pantry',[4,5,6,7,8]],
 ['Bakery & grains',[12,10,11]],
 ['Protein & snacks',[0,9]]
]
const excluded=new Set(JSON.parse(localStorage.webpShopping||'{}').off||[])
let pendingOnly=false
function render(){
 notice.hidden=true
 const monday=shift(nowDay,-weekday(nowDay))
 const key='weekly-'+monday
 const cart=new Set(JSON.parse(localStorage[key]||'[]'))
 const date=s=>new Date(s+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})
 shopDates.textContent=date(monday)+' – '+date(shift(monday,6))
 list.replaceChildren()
 const rows=[]
 for(const [title,ids] of aisles){
  const group=document.createElement('div')
  group.className='aisle'
  const heading=document.createElement('h2')
  heading.textContent=title
  group.append(heading)
  for(const id of ids){
   if(excluded.has(id))continue
   const [name,q,unit]=items[id]
   const row=document.createElement('label')
   row.innerHTML='<input type=checkbox><span>'+name+'</span><b>'+q+' '+unit+'</b>'
   const box=row.firstChild
   box.checked=cart.has(id)
   box.onchange=event=>{
    cart[box.checked?'add':'delete'](id)
    localStorage[key]=JSON.stringify([...cart])
    update()
    if(event)offerUndo(name,box)
   }
   rows.push(box)
   group.append(row)
  }
  list.append(group)
 }
 const empty=document.createElement('p')
 empty.className='panel'
 list.append(empty)
 function update(){
  const picked=rows.filter(box=>box.checked).length
  const left=rows.length-picked
  progressText.textContent=rows.length?(left?picked+' of '+rows.length+' picked up':'All '+picked+' items picked up ✓'):'Choose items to get started'
  segments.innerHTML=rows.map((_,i)=>i<picked?'<i class=filled></i>':'<i></i>').join('')
  remaining.textContent='To buy · '+left
  remaining.setAttribute('aria-pressed',pendingOnly)
  allItems.setAttribute('aria-pressed',!pendingOnly)
  for(const box of rows)box.parentElement.hidden=pendingOnly&&box.checked
  for(const group of list.querySelectorAll('.aisle'))group.hidden=!group.querySelector('label:not([hidden])')
  empty.hidden=rows.length>0&&(!pendingOnly||left>0)
  empty.textContent=rows.length?'Shopping complete. Select All to review your list.':'Use Edit list to add groceries.'
 }
 remaining.onclick=()=>{pendingOnly=true;update()}
 allItems.onclick=()=>{pendingOnly=false;update()}
 update()
}
editList.onclick=()=>{
 checks.replaceChildren()
 items.forEach(([name],id)=>{
  const label=document.createElement('label')
  label.innerHTML='<input type=checkbox> '+name
  label.firstChild.checked=!excluded.has(id)
  label.firstChild.onchange=e=>{
   excluded[e.target.checked?'delete':'add'](id)
   localStorage.webpShopping=JSON.stringify({off:[...excluded]})
   render()
  }
  checks.append(label)
 })
 edit.showModal()
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
