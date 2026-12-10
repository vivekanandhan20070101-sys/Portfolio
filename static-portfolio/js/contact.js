/* Contact: channel cards (from profile API) + form submission. */
(function () {
  'use strict';
  var P = window.PortfolioAPI;
  if (!P) return;
  var esc = P.esc, $ = P.$, ICONS = P.ICONS, state = P.state;

  window.renderContactChannels = function () {
    var wrap = $('#contactChannels');
    if (!wrap) return;
    var p = state.profile;
    var rows = [
      { icon: ICONS.mail, label: 'Email', value: p.email, href: 'mailto:' + p.email },
      { icon: ICONS.phone, label: 'Phone', value: p.phone, href: 'tel:' + String(p.phone || '').replace(/\s/g, '') },
      { icon: ICONS.pin, label: 'Location', value: p.location },
      { icon: ICONS.github, label: 'GitHub', value: 'vivekanandhan20070101-sys', href: p.githubUrl },
      { icon: ICONS.linkedin, label: 'LinkedIn', value: 'Vivekanandhan S.', href: p.linkedinUrl },
    ];
    wrap.innerHTML = rows.map(function (r) {
      var val = r.href
        ? '<a class="channel-value" href="' + esc(r.href) + '"' + (/^https?:/.test(r.href) ? ' target="_blank" rel="noreferrer"' : '') + '>' + esc(r.value) + '</a>'
        : '<span class="channel-value">' + esc(r.value) + '</span>';
      return '<div class="card channel card-hover"><span class="fact-icon teal">' + r.icon + '</span><div><small>' + esc(r.label) + '</small>' + val + '</div></div>';
    }).join('');
  };

  var form = $('#contactForm');
  if (!form) return;
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var ok = $('#contactOk'), err = $('#contactErr'), btn = $('#contactBtn');
    ok.hidden = true; err.hidden = true;
    var body = {
      name: $('#ctName').value.trim(), email: $('#ctEmail').value.trim(),
      subject: $('#ctSubject').value.trim(), message: $('#ctMessage').value.trim(),
      website: $('#ctWebsite').value,
    };
    if (body.name.length < 2) { err.textContent = 'Please enter your name.'; err.hidden = false; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(body.email)) { err.textContent = 'Please enter a valid email address.'; err.hidden = false; return; }
    if (body.message.length < 10) { err.textContent = 'Please write a message of at least 10 characters.'; err.hidden = false; return; }
    btn.disabled = true; btn.textContent = 'Sending…';
    try {
      var res = await fetch(P.apiUrl('/api/contact'), {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
      ok.textContent = data.message || 'Message received. Thank you!';
      ok.hidden = false;
      form.reset();
    } catch (ex) {
      err.textContent = ex.message || 'Something went wrong. Please try again.';
      err.hidden = false;
    } finally { btn.disabled = false; btn.textContent = 'Send Message'; }
  });
})();
