function validRecords(records){
 if(!records||typeof records!=='object'||Array.isArray(records)||!Object.keys(records).length)return false
 return Object.entries(records).every(([day,r])=>{
  const date=new Date(day)
  return /^\d{4}-\d\d-\d\d$/.test(day)&&Number.isFinite(+date)&&date.toISOString().startsWith(day)
   &&r&&typeof r==='object'&&!Array.isArray(r)
   &&(r.workout===undefined||typeof r.workout==='string'&&r.workout.length<=200)
   &&(r.kg==null||Number.isFinite(r.kg)&&r.kg>0&&r.kg<=999)
   &&['Attended','Rest day','Missed','Unlogged',undefined].includes(r.gym)
   &&Array.isArray(r.done??[])&&(r.done??[]).every(i=>Number.isInteger(i)&&i>=0&&i<5)
 })
}

export async function backups(req,db){
 if(!db)return new Response(null,{status:503})
 const params=new URL(req.url).searchParams
 if(req.method==='GET'&&params.has('id')){
  const id=params.get('id')
  if(!/^\d+$/.test(id))return new Response(null,{status:400})
  const row=await db.prepare('SELECT month,snapshot FROM monthly_backups WHERE id=?').bind(id).first()
  if(!row)return new Response(null,{status:404})
  return new Response(row.snapshot,{headers:{'Content-Type':'application/json','Content-Disposition':'attachment; filename="WebP-Health-'+row.month+'-'+id+'.json"'}})
 }
 const device=params.get('device')
 if(!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(device))return new Response(null,{status:400})
 const month=new Date(Date.now()+330*60000).toISOString().slice(0,7)
 if(req.method==='POST'){
  const bytes=await req.arrayBuffer()
  if(bytes.byteLength>1800000)return new Response(null,{status:413})
  let data
  try{data=JSON.parse(new TextDecoder().decode(bytes))}catch{}
  if(!validRecords(data?.records))return new Response(null,{status:400})
  await db.prepare('INSERT INTO monthly_backups(device,month,snapshot) VALUES(?,?,?) ON CONFLICT(device,month) DO NOTHING')
   .bind(device,month,JSON.stringify({records:data.records})).run()
 }else if(req.method!=='GET')return new Response(null,{status:405})
 const {results}=await db.prepare('SELECT id,month,saved,device=? AS own FROM monthly_backups ORDER BY id DESC').bind(device).all()
 return Response.json({month,results})
}
