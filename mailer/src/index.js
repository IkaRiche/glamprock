// glamprock-mailer: only reachable via service binding (workers.dev disabled, no routes).
// send_email binding is pinned to destination info@glamprock.eu, sender form@glamprock.eu.
export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return new Response('method', { status: 405 });
    const d = await request.json().catch(() => null);
    if (!d) return Response.json({ ok: false, error: 'bad json' }, { status: 400 });
    const text = [
      'New GlampRock enquiry from glamprock.eu',
      '',
      `Name: ${d.name}`,
      `Email: ${d.email}`,
      `Site country / region: ${d.country || '—'}`,
      `Interested in: ${d.model || '—'}`,
      `Units: ${d.qty || '—'}`,
      '',
      'About the site:',
      d.message || '—',
    ].join('\n');
    try {
      const r = await env.EMAIL.send({
        to: 'info@glamprock.eu',
        from: { email: 'form@glamprock.eu', name: 'GlampRock website' },
        replyTo: d.email,
        subject: `GlampRock website enquiry — ${d.name} (${d.country || 'site tbc'})`,
        text,
      });
      return Response.json({ ok: true, messageId: r.messageId });
    } catch (e) {
      return Response.json({ ok: false, error: String(e.code || e.message || e) }, { status: 502 });
    }
  },
};
