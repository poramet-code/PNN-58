exports.handler = async (ev) => {
  const send = (body) => ({ statusCode: 200, headers: { 'Content-Type': 'application/json' }, body });
  try {
    const { action, data, token } = JSON.parse(ev.body);
    const r = await fetch(process.env.GAS_URL, { method: 'POST', body: JSON.stringify({
      action, data, token, key: process.env.API_KEY, ip: ev.headers['x-nf-client-connection-ip'] }) });
    return send(JSON.stringify(await r.json()));
  } catch { return send('{"success":false,"error":"เชื่อมต่อฐานข้อมูลไม่ได้ ตรวจ GAS_URL และการ Deploy"}'); }
};
