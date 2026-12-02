// บันทึกผังโต๊ะ: ตรวจรหัสฝั่งเซิร์ฟเวอร์ แล้วเขียนลง Supabase ด้วยกุญแจลับ (ไม่เปิดให้เขียนจากเบราว์เซอร์)
// ตั้งค่าใน Vercel > Settings > Environment Variables:
//   SEAT_PIN                   = 9999
//   SUPABASE_URL               = https://xdvjfpvpwghtwzzrvesm.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY  = (คัดลอกจาก Supabase > Settings > API > service_role)
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};
  if (String(body.pin || '') !== String(process.env.SEAT_PIN || '')) {
    return res.status(403).json({ error: 'pin' });
  }
  if (body.check) return res.status(200).json({ ok: true });
  if (!body.data || typeof body.data !== 'object') return res.status(400).json({ error: 'data' });

  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return res.status(500).json({ error: 'server not configured' });

  const r = await fetch(url + '/rest/v1/seating_config?on_conflict=id', {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: 'Bearer ' + key,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal'
    },
    body: JSON.stringify({ id: 1, data: body.data, updated_at: new Date().toISOString() })
  });
  if (!r.ok) return res.status(500).json({ error: 'supabase ' + r.status, detail: await r.text() });
  return res.status(200).json({ ok: true });
};
