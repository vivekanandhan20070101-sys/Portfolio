/* Certificates: dynamic catalog (search, DB-derived filters, sort,
   load-more, preview dialog). Works on index.html and certificates.html. */
(function () {
  'use strict';
  var P = window.PortfolioAPI;
  if (!P) return;
  var esc = P.esc, fmtDate = P.fmtDate, isPdf = P.isPdf, apiUrl = P.apiUrl, apiGet = P.apiGet;
  var $ = P.$, ICONS = P.ICONS, state = P.state;

  var certGrid = $('#certGrid');
  if (!certGrid) return; // not a page with the gallery

  var LIMIT = 12;

  function certCard(c) {
    state.certsById[c._id] = c;
    var thumb = c.thumbnailUrl || (!c.pdfUrl && !isPdf(c.imageUrl) ? c.imageUrl : '');
    var verified = c.verificationStatus === 'Verified';
    var badge = '<span class="badge cert-badge ' + (verified ? 'teal' : 'gold') + '">' + (verified ? ICONS.check : ICONS.clock) + esc(c.verificationStatus || 'Pending') + '</span>';
    var media = (thumb
      ? '<img src="' + esc(apiUrl(thumb)) + '" alt="Certificate: ' + esc(c.title) + '" loading="lazy" onerror="this.remove()" />'
      : '<span class="media-icon">' + (isPdf(c.pdfUrl || c.imageUrl) ? ICONS.file : ICONS.award) + '</span>') + badge;
    var meta = '<div class="row"><dt>Issued</dt><dd>' + esc(fmtDate(c.issueDate)) + '</dd></div>' +
      (c.credentialId ? '<div class="row"><dt>Credential ID</dt><dd class="mono" title="' + esc(c.credentialId) + '">' + esc(c.credentialId) + '</dd></div>' : '');
    return '<article class="card card-hover cert-card" data-tilt><div class="cert-media">' + media + '</div>' +
      '<div class="cert-body"><p class="cert-cat">' + esc(c.category) + '</p>' +
      '<h3>' + esc(c.title) + '</h3><p class="cert-issuer">' + esc(c.issuer) + '</p>' +
      '<dl class="cert-meta">' + meta + '</dl>' +
      '<div class="cert-actions"><button class="btn btn-primary btn-sm" type="button" data-cert-open="' + esc(c._id) + '">' + ICONS.eye + 'View Certificate</button></div>' +
      '</div></article>';
  }

  async function loadCertificates(reset) {
    var f = state.certFilters;
    if (reset) { f.page = 1; certGrid.innerHTML = ''; }
    var params = new URLSearchParams();
    Object.keys(f).forEach(function (k) { if (f[k] !== '' && f[k] !== undefined) params.set(k, String(f[k])); });
    params.set('limit', String(LIMIT));
    var errEl = $('#certError'), countEl = $('#certCount');
    try {
      var data = await apiGet('/api/certificates?' + params.toString());
      state.certTotal = data.total;
      state.certCount = data.total;
      if (countEl) countEl.textContent = data.total + ' certificate' + (data.total === 1 ? '' : 's') + ' found';
      var html = data.data.map(certCard).join('');
      if (reset) certGrid.innerHTML = html; else certGrid.insertAdjacentHTML('beforeend', html);
      var hasFilters = f.search || f.category || f.issuer || f.year || f.status;
      var empty = $('#certEmpty');
      if (empty) {
        empty.hidden = data.total !== 0;
        $('#certEmptyText').textContent = !hasFilters
          ? 'Certificates will appear here as they are earned and published.'
          : 'No certificates match your current search and filters. Try clearing them to see everything.';
      }
      var more = $('#certLoadMore');
      if (more) more.hidden = !(f.page < data.pages);
      if (errEl) errEl.hidden = true;
    } catch (e) {
      if (errEl) { errEl.textContent = 'Certificates could not be loaded right now. Please try again shortly.'; errEl.hidden = false; }
    }
  }

  function bindControls() {
    var debounce;
    var search = $('#certSearch');
    if (search) search.addEventListener('input', function (e) {
      clearTimeout(debounce);
      var v = e.target.value;
      debounce = setTimeout(function () { state.certFilters.search = v; loadCertificates(true); }, 300);
    });
    [['#fltCategory', 'category'], ['#fltIssuer', 'issuer'], ['#fltYear', 'year'], ['#fltStatus', 'status'], ['#fltSort', 'sort']].forEach(function (pair) {
      var el = $(pair[0]);
      if (el) el.addEventListener('change', function (e) { state.certFilters[pair[1]] = e.target.value; loadCertificates(true); });
    });
    var reset = $('#certReset');
    if (reset) reset.addEventListener('click', function () {
      state.certFilters = { search: '', category: '', issuer: '', year: '', status: '', sort: 'newest', page: 1 };
      if (search) search.value = '';
      ['#fltCategory', '#fltIssuer', '#fltYear', '#fltStatus'].forEach(function (s) { var el = $(s); if (el) el.value = ''; });
      var sort = $('#fltSort'); if (sort) sort.value = 'newest';
      loadCertificates(true);
    });
    var more = $('#certLoadMore');
    if (more) more.addEventListener('click', function () { state.certFilters.page += 1; loadCertificates(false); });
  }

  async function loadFilterOptions() {
    var results = await Promise.allSettled([
      apiGet('/api/certificates/categories'), apiGet('/api/certificates/issuers'), apiGet('/api/certificates/years'),
    ]);
    function fill(sel, vals) {
      var el = $(sel); if (!el) return;
      vals.forEach(function (v) { var o = document.createElement('option'); o.value = String(v); o.textContent = String(v); el.appendChild(o); });
    }
    if (results[0].status === 'fulfilled') fill('#fltCategory', results[0].value);
    if (results[1].status === 'fulfilled') fill('#fltIssuer', results[1].value);
    if (results[2].status === 'fulfilled') fill('#fltYear', results[2].value);
  }

  /* Preview dialog */
  var certDialog = $('#certDialog'), zoom = 1;
  function openCert(id) {
    var c = state.certsById[id];
    if (!c || !certDialog) return;
    zoom = 1;
    $('#zoomLabel').textContent = '100%';
    $('#zoomOut').hidden = $('#zoomIn').hidden = false;
    $('#certDialogTitle').textContent = c.title;
    $('#certDialogSub').textContent = c.issuer + ' · ' + fmtDate(c.issueDate) + (c.verificationStatus === 'Verified' ? ' · Verified' : '');
    var body = $('#certDialogBody');
    var pdf = !!c.pdfUrl || isPdf(c.imageUrl);
    var fileUrl = apiUrl(c.pdfUrl || c.imageUrl || '');
    if (pdf) {
      body.innerHTML = '<iframe title="Certificate PDF: ' + esc(c.title) + '" src="' + esc(fileUrl) + '"></iframe>';
      $('#zoomOut').hidden = $('#zoomIn').hidden = true;
    } else if (c.imageUrl) {
      body.innerHTML = '<img id="certPreviewImg" src="' + esc(fileUrl) + '" alt="Certificate: ' + esc(c.title) + '" onerror="this.replaceWith(Object.assign(document.createElement(\'p\'),{className:\'muted\',textContent:\'Preview unavailable — the source file could not be loaded.\'}))" />';
    } else {
      body.innerHTML = '<p class="muted" style="text-align:center;padding:3rem 0">No preview file is attached to this certificate yet.</p>';
    }
    var foot = '';
    if (c.credentialId) foot += '<span>Credential ID: <span class="mono">' + esc(c.credentialId) + '</span></span>';
    foot += '<span>Category: <span class="mono">' + esc(c.category) + '</span></span>';
    foot += '<span>Status: <span class="mono">' + esc(c.verificationStatus) + '</span></span>';
    if (c.verificationUrl) foot += '<a href="' + esc(c.verificationUrl) + '" target="_blank" rel="noreferrer" style="color:var(--gold)">Verify credential</a>';
    $('#certDialogFoot').innerHTML = foot;
    var dl = $('#certDownload');
    if (c.allowDownload !== false && (c.pdfUrl || c.imageUrl)) { dl.href = fileUrl; dl.hidden = false; } else dl.hidden = true;
    if (typeof certDialog.showModal === 'function') certDialog.showModal(); else certDialog.setAttribute('open', '');
  }
  function setZoom(z) {
    zoom = Math.max(0.5, Math.min(3, Math.round(z * 100) / 100));
    $('#zoomLabel').textContent = Math.round(zoom * 100) + '%';
    var img = $('#certPreviewImg'); if (img) img.style.transform = 'scale(' + zoom + ')';
  }
  if (certDialog) {
    $('#zoomIn').addEventListener('click', function () { setZoom(zoom + 0.25); });
    $('#zoomOut').addEventListener('click', function () { setZoom(zoom - 0.25); });
    $('#certClose').addEventListener('click', function () { certDialog.close(); });
    $('#certFullscreen').addEventListener('click', function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (certDialog.requestFullscreen) certDialog.requestFullscreen().catch(function () {});
    });
    certDialog.addEventListener('click', function (e) { if (e.target === certDialog) certDialog.close(); });
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-cert-open]');
      if (btn) openCert(btn.getAttribute('data-cert-open'));
    });
  }

  bindControls();
  loadFilterOptions();
  loadCertificates(true);
  window.loadCertificates = loadCertificates;
  window.openCert = openCert;
})();
