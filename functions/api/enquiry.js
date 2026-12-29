// Pages Function: POST /api/enquiry -> service binding MAILER (glamprock-mailer Worker)
export async function onRequestPost({ request, env }) {
  const json = (obj, status = 200) =>
    new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json' } });
  let d;
  try { d = await request.json(); } catch { return json({ ok: false, error: 'bad json' }, 400); }
  if (d.website) return json({ ok: true }); // honeypot
  const s = (v, n) => String(v ?? '').trim().slice(0, n);
  const name = s(d.name, 120), email = s(d.email, 200), country = s(d.country, 160);
  const model = s(d.model, 80), qty = s(d.qty, 20), message = s(d.message, 4000);
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
    return json({ ok: false, error: 'name and a valid email are required' }, 400);
  if (!env.MAILER) return json({ ok: false, error: 'mailer not bound' }, 503);
  let res;
  try { res = await env.MAILER.fetch('https://mailer.internal/send', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name, email, country, model, qty, message }),
  });
  } catch (e) { return json({ ok: false, error: 'mailer fetch: ' + String(e.message || e) }, 502); }
  const out = await res.json().catch(() => ({}));
  if (!res.ok || !out.ok) return json({ ok: false, error: out.error || 'send failed' }, 502);
  return json({ ok: true, messageId: out.messageId });
}
