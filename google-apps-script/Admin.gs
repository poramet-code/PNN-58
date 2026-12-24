function boot(d){
  const events=read('Events').reverse(),eventId=d.eventId||(events[0]||[])[0]||'';
  return {events,eventId,members:read('Members'),att:read('Attendance').filter(a=>a[0]===eventId)};
}
function setOpen(id){
  const e=read('Events').map(r=>{r[6]=r[0]===id?'1':'0';return r});
  write('Events',2,e);
}
function saveEvent(d){
  const t=/^\d\d:\d\d$/;
  if(!d.name||!d.date||![d.start,d.late,d.end].every(x=>t.test(x))||!(d.start<=d.late&&d.late<=d.end))fail('กรอกข้อมูลกิจกรรมให้ถูกต้อง');
  const id='E'+Date.now();
  append('Events',[id,clean(d.name),d.date,d.start,d.late,d.end,'0']);
  setOpen(id);
}
function toggle(d){
  const e=read('Events').find(r=>r[0]===d.eventId)||fail('ไม่พบกิจกรรม');
  setOpen(e[6]==='1'?'':e[0]);
}
const clean=v=>String(v||'').trim().slice(0,150).replace(/^[=+\-@]/,"'$&");
// วางจากชีตได้เลย: รหัส ชื่อ ชื่อเล่น ปี คณะ ฝ่าย [0=ระงับ]
function importMembers(d){
  const m=new Map(read('Members').map(r=>[r[0],r])),skipped=[];let count=0;
  String(d.text||'').split('\n').filter(x=>x.trim()).forEach(line=>{
    const c=line.split(line.includes('\t')?'\t':','),id=normId(c[0]);
    if(!id||!clean(c[1])){skipped.push(line.slice(0,40));return}
    m.set(id,[id,...[1,2,3,4,5].map(i=>clean(c[i])),(c[6]||'').trim()==='0'?'0':'1']);count++;
  });
  write('Members',2,[...m.values()]);
  return {count,skipped};
}
function mark(d){
  if(!['มา','มาสาย','ขาด','ลา'].includes(d.status))fail('สถานะไม่ถูกต้อง');
  const all=read('Attendance'),i=all.findIndex(a=>a[0]===d.eventId&&a[1]===d.id);
  if(i<0)append('Attendance',[d.eventId,d.id,'',d.status]);
  else write('Attendance',i+2,[[d.eventId,d.id,all[i][2],d.status]]);
}
