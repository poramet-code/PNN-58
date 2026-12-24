function current(){
  const r=read('Events').find(x=>x[6]==='1');
  if(!r)return null;
  const t=now('yyyy-MM-dd HH:mm');
  return {id:r[0],name:r[1],date:r[2],start:r[3],late:r[4],end:r[5],
    ready:t>=r[2]+' '+r[3]&&t<=r[2]+' '+r[5],isLate:t>=r[2]+' '+r[4]};
}
// หน้าแรกเรียกครั้งเดียวได้ทั้งกิจกรรมและรายชื่อ (แคช 15 วินาที)
function home(){
  const c=cache().get('home');if(c)return JSON.parse(c);
  const event=current();let list=[];
  if(event){
    const m=new Map(read('Members').map(r=>[r[0],r]));
    list=read('Attendance').filter(a=>a[0]===event.id&&(a[3]==='มา'||a[3]==='มาสาย'))
      .map(a=>{const p=m.get(a[1])||[];return [p[2],p[5],a[2],a[3]]}).reverse();
  }
  const out={event,list},text=JSON.stringify(out);
  if(text.length<30000)cache().put('home',text,15);
  return out;
}
function normId(v){
  const d=String(v||'').replace(/\D/g,'');
  return d.length===10?d.slice(0,9)+'-'+d[9]:'';
}
function find(d,ip){
  limit('s'+ip);
  const id=normId(d.id),m=read('Members').find(r=>r[0]===id&&r[6]!=='0');
  if(!m){limit('s'+ip,true);fail('ไม่พบข้อมูลสมาชิก')}
  return {id,name:m[1],nickname:m[2],year:m[3],faculty:m[4],department:m[5]};
}
function checkin(d,ip){
  const p=find(d,ip),e=current();
  if(!e||e.id!==d.eventId||!e.ready)fail('ยังไม่เปิดหรือหมดเวลาเช็คชื่อ');
  const old=read('Attendance').find(a=>a[0]===e.id&&a[1]===p.id);
  if(old)return {duplicate:true,name:p.name,time:old[2],status:old[3]};
  const time=now('HH:mm:ss'),status=e.isLate?'มาสาย':'มา';
  append('Attendance',[e.id,p.id,time,status]);
  return {name:p.name,time,status};
}
