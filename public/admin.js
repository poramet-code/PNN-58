let token,D,rows=[];const S=['ยังไม่เช็ค','มา','มาสาย','ขาด','ลา'];
const call=(a,d)=>api(a,d,token);
async function load(id){
  D=await call('boot',{eventId:id});
  $('sel').innerHTML=D.events.map(e=>`<option value="${esc(e[0])}">${esc(e[2]+' '+e[1])}${e[6]==='1'?' (เปิด)':''}</option>`).join('');
  $('sel').value=D.eventId;
  const e=D.events.find(x=>x[0]===D.eventId),ended=e&&new Date()>new Date(e[2]+'T'+e[5]+'+07:00');
  const a=new Map(D.att.map(r=>[r[1],r]));
  rows=D.members.filter(m=>m[6]!=='0'||a.has(m[0])).map(m=>({m,time:a.get(m[0])?.[2]||'',s:a.get(m[0])?.[3]||(ended?'ขาด':'ยังไม่เช็ค')}));
  const came=l=>l.filter(r=>r.s==='มา'||r.s==='มาสาย').length;
  $('kpi').innerHTML=[['สมาชิก',rows.length],['กิจกรรม',D.events.length],...S.map(s=>[s,rows.filter(r=>r.s===s).length])].map(k=>`<div>${k[0]}<b>${k[1]}</b></div>`).join('');
  $('dept').innerHTML=[...new Set(rows.map(r=>r.m[5]))].map(n=>{const l=rows.filter(r=>r.m[5]===n);return `${esc(n)} ${came(l)}/${l.length}<progress max="${l.length}" value="${came(l)}"></progress>`}).join('');
  $('ml').innerHTML=table(['รหัส','ชื่อ','ฝ่าย','สถานะ'],D.members.map(m=>[esc(m[0]),esc(m[1]),esc(m[5]),m[6]==='0'?'ระงับ':'ใช้งาน']));
  draw();
}
const shown=()=>rows.filter(r=>(r.m.join(' ')+r.s).includes($('q').value));
function draw(){$('tb').innerHTML=table(['รหัส','ชื่อ','ฝ่าย','เวลา','สถานะ'],shown().map(r=>[esc(r.m[0]),esc(r.m[1]),esc(r.m[5]),esc(r.time),`<select data-id="${esc(r.m[0])}">${S.map(s=>`<option ${s===r.s?'selected':''}>${s}</option>`).join('')}</select>`]))}
const act=(b,fn)=>$(b).onclick=()=>run($(b),fn);
act('go',async()=>{token=(await api('login',{password:$('pw').value})).token;await load();$('login').hidden=true;$('app').hidden=false});
act('add',async()=>{await call('saveEvent',Object.fromEntries(['name','date','start','late','end'].map(k=>[k,$(k).value])));await load();toast('สร้างแล้ว')});
act('tog',async()=>{if(confirm('ยืนยันเปิด/ปิด?')){await call('toggle',{eventId:D.eventId});await load(D.eventId)}});
act('imp',async()=>{const r=await call('importMembers',{text:$('text').value});await load(D.eventId);toast(`บันทึก ${r.count} คน ข้าม ${r.skipped.length} แถว`);$('text').value=r.skipped.join('\n')});
document.querySelector('nav').onclick=e=>{const t=e.target.dataset.t;if(t)['dash','att','evt','mem'].forEach(i=>$(i).hidden=i!==t)};
$('sel').onchange=()=>load($('sel').value).catch(e=>toast(e.message));
$('q').oninput=draw;
$('tb').onchange=async e=>{try{if(confirm('ยืนยันแก้สถานะ?'))await call('mark',{eventId:D.eventId,id:e.target.dataset.id,status:e.target.value});await load(D.eventId)}catch(x){toast(x.message)}};
$('csv').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+shown().map(r=>[...r.m.slice(0,6),r.time,r.s].map(v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\n')]));a.download='attendance.csv';a.click()};
