let ev;
async function load(){
  try{const d=await api('home');ev=d.event;
    $('ev').textContent=ev?`${ev.name} · ${ev.date} ${ev.start}–${ev.end}`:'ยังไม่มีกิจกรรมที่เปิด';
    $('n').textContent=d.list.length;
    $('list').innerHTML=table(['ชื่อเล่น','ฝ่าย','เวลา','สถานะ'],d.list.map(r=>r.map(esc)));
  }catch(e){$('ev').textContent=e.message}
}
$('go').onclick=()=>run($('go'),async()=>{
  $('out').innerHTML='';
  const p=await api('find',{id:$('sid').value});
  $('out').innerHTML=`<h3>${esc(p.name)} (${esc(p.nickname)})</h3><p>${esc(p.id)}<br>ปี ${esc(p.year)} ${esc(p.faculty)}<br>${esc(p.department)}</p><button id="ok">ยืนยันและบันทึก</button>`;
  $('ok').onclick=()=>run($('ok'),async()=>{
    const r=await api('checkin',{id:p.id,eventId:ev?.id});
    $('out').innerHTML=`<h2 style="color:#059669">✓ ${r.duplicate?'เช็คชื่อไปแล้ว':'บันทึกเรียบร้อย'}</h2><p>${esc(r.name)}<br>${esc(r.time)} ${esc(r.status)}</p>`;
    $('sid').value='';load();
  });
});
load();setInterval(()=>document.hidden||load(),30000);
