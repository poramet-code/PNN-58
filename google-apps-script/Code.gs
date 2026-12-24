const DB={Members:['student_id','name','nickname','year','faculty','department','active'],
Events:['event_id','name','date','start','late','end','open'],
Attendance:['event_id','student_id','time','status']};
const cache=()=>CacheService.getScriptCache();
const prop=k=>PropertiesService.getScriptProperties().getProperty(k);
const fail=m=>{throw {msg:m}};
const now=f=>Utilities.formatDate(new Date(),'Asia/Bangkok',f);
const sheet=n=>SpreadsheetApp.getActive().getSheetByName(n);
const read=n=>sheet(n).getDataRange().getDisplayValues().slice(1);
function write(n,row,data){
  if(data.length)sheet(n).getRange(row,1,data.length,data[0].length).setNumberFormat('@').setValues(data);
}
const append=(n,r)=>write(n,sheet(n).getLastRow()+1,[r]);
function setup(){
  for(const n in DB)if(!sheet(n)){SpreadsheetApp.getActive().insertSheet(n);write(n,1,[DB[n]])}
}
function limit(k,add){
  const n=Number(cache().get(k)||0);
  if(n>=20)fail('ลองหลายครั้งเกินไป รอ 10 นาที');
  if(add)cache().put(k,String(n+1),600);
}
function login(d,ip){
  limit('a'+ip);
  if(!prop('ADMIN_PASSWORD')||d.password!==prop('ADMIN_PASSWORD')){limit('a'+ip,true);fail('รหัสผ่านไม่ถูกต้อง')}
  const token=Utilities.getUuid();cache().put('t'+token,'1',21600);
  return {token};
}
function doPost(e){
  let out;
  try{
    const q=JSON.parse(e.postData.contents);
    if(!prop('API_KEY')||q.key!==prop('API_KEY'))fail('API_KEY ไม่ตรงกัน');
    const pub={home,find,checkin,login},adm={boot,saveEvent,toggle,importMembers,mark};
    let f=pub[q.action];
    if(!f){if(!cache().get('t'+q.token))fail('กรุณาเข้าสู่ระบบใหม่');f=adm[q.action]}
    const d=q.data||{};
    // คำสั่งที่เขียนข้อมูลต้องล็อกก่อน
    const lock=['checkin','saveEvent','toggle','importMembers','mark'].includes(q.action)&&LockService.getScriptLock();
    if(lock)lock.waitLock(20000);
    try{out={success:true,data:f(d,q.ip)};if(lock){SpreadsheetApp.flush();cache().remove('home')}}
    finally{if(lock)lock.releaseLock()}
  }catch(err){console.error(err);out={success:false,error:err.msg||'ระบบขัดข้อง กรุณาลองใหม่'}}
  return ContentService.createTextOutput(JSON.stringify(out));
}
