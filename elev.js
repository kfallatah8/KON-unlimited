/* أطلس كُن · real lead delivery + analytics context. Every request a buyer sends reaches KON's
   leads page (and the team's phone) through /api/lead; the copy on the device stays as a backup. */
(() => {
  const qp = new URLSearchParams(location.search);
  window.sendLead = async o => {
    const body = Object.assign({ page: location.href, referrer: document.referrer, client: qp.get('client') || '', wa: qp.get('wa') || '' }, o);
    try { if (!body.plan && window.A && A.data && A.data.plan) body.plan = A.data.plan.name; } catch (_) {}
    try { const r = await fetch('/api/lead', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); const j = await r.json(); return !!j.ok; }
    catch (_) { return false; }
  };
  try { if (window.posthog) posthog.register({ site: 'atlas', client: qp.get('client') || 'demo' }); } catch (_) {}
})();
