/* First-party pageview analytics → POST /api/analytics/pageview.
   One event per page per browser session (sessionStorage flag).
   No cookies/localStorage are used for tracking. */
(function () {
  'use strict';
  var P = window.PortfolioAPI;
  if (!P) return;
  try {
    var key = 'pv:' + location.pathname;
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, '1');
    fetch(P.apiUrl('/api/analytics/pageview'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: location.pathname, referrer: document.referrer || '' }),
      keepalive: true,
    }).catch(function () { /* analytics must never break the page */ });
  } catch (e) { /* ignore */ }
})();
