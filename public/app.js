const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function toast(m){$('toast').textContent=m;$('toast').hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').hidden=true,4000)}
async function api(action,data,token){
  const r=await fetch('/.netlify/functions/api',{method:'POST',body:JSON.stringify({action,data,token})});
  if(!r.ok)throw Error('ไม่พบ API (HTTP '+r.status+')');
  const j=await r.json();if(!j.success)throw Error(j.error);return j.data;
}
async function run(b,fn){b.disabled=true;b.classList.add('busy');try{await fn()}catch(e){toast(e.message)}b.disabled=false;b.classList.remove('busy')}
const table=(head,rows)=>'<table><tr>'+head.map(h=>'<th>'+h).join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c).join('')+'</tr>').join('')+'</table>';
