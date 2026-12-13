/* Vanilla admin dashboard — HTML/CSS/JS only, same API as the React admin. */
(function () {
  'use strict';

  var API_BASE = (function () {
    var h = location.hostname;
    if (h.endsWith('github.io')) return 'https://portfolio-api-m2gx.onrender.com';
    if ((h === 'localhost' || h === '127.0.0.1') && location.port !== '5000') return 'http://localhost:5000';
    return '';
  })();
  var REMOTE_API = 'https://portfolio-api-m2gx.onrender.com';
  function apiUrl(path) {
    if (API_BASE) return API_BASE + path;
    if (location.protocol === 'file:') return REMOTE_API + path;
    return path;
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function fmtDate(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    return isNaN(d) ? '—' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function $(s, r) { return (r || document).querySelector(s); }
  function $all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  var toastTimer = null;
  function toast(msg, kind) {
    var t = $('#toast');
    t.textContent = msg;
    t.className = 'toast' + (kind === 'error' ? ' error' : '');
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 4200);
  }

  var confirmResolve = null;
  function confirmAction(title, message, confirmLabel) {
    $('#confirmTitle').textContent = title;
    $('#confirmMsg').textContent = message;
    $('#confirmOk').textContent = confirmLabel || 'Delete';
    var modal = $('#confirmModal');
    modal.hidden = false;
    $('#confirmCancel').focus();
    return new Promise(function (resolve) { confirmResolve = resolve; });
  }
  $('#confirmOk').addEventListener('click', function () { $('#confirmModal').hidden = true; if (confirmResolve) confirmResolve(true); });
  $('#confirmCancel').addEventListener('click', function () { $('#confirmModal').hidden = true; if (confirmResolve) confirmResolve(false); });

  async function api(path, opts) {
    opts = opts || {};
    var res = await fetch(apiUrl(path), {
      method: opts.method || 'GET',
      credentials: 'include',
      headers: opts.body ? { 'Content-Type': 'application/json' } : undefined,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    var data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (!res.ok) throw new Error((data && data.error) || ('Request failed (' + res.status + ')'));
    return data;
  }
  // Multipart upload (POST or PUT) with progress callbacks.
  function upload(method, path, formData, onProgress) {
    return new Promise(function (resolve, reject) {
      var xhr = new XMLHttpRequest();
      xhr.open(method, apiUrl(path));
      xhr.withCredentials = true;
      xhr.upload.onprogress = function (e) {
        if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
      };
      xhr.onload = function () {
        var data = null;
        try { data = xhr.responseText ? JSON.parse(xhr.responseText) : null; } catch (e) { data = null; }
        if (xhr.status >= 200 && xhr.status < 300) resolve(data);
        else reject(new Error((data && data.error) || ('Request failed (' + xhr.status + ')')));
      };
      xhr.onerror = function () { reject(new Error('Network error during upload')); };
      xhr.send(formData);
    });
  }

  var TAB = 'overview';
  var editing = { project: null, cert: null, skill: null, formOpen: {} };

  function showLogin() { $('#loginView').hidden = false; $('#dashView').hidden = true; }
  function showDash(admin) {
    $('#loginView').hidden = true; $('#dashView').hidden = false;
    $('#adminWho').textContent = 'Protected · ' + admin.email;
    renderTab(TAB);
  }

  $('#loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var btn = $('#loginBtn'), err = $('#loginErr');
    err.hidden = true; btn.disabled = true; btn.textContent = 'Signing in…';
    try {
      var d = await api('/api/admin/login', { method: 'POST', body: { email: $('#loginEmail').value.trim(), password: $('#loginPass').value } });
      showDash(d.admin);
      toast('Signed in as ' + d.admin.email);
    } catch (ex) {
      err.textContent = ex.message; err.hidden = false;
    } finally { btn.disabled = false; btn.textContent = 'Sign in'; }
  });
  $('#logoutBtn').addEventListener('click', async function () {
    try { await api('/api/admin/logout', { method: 'POST' }); } catch (e) { /* cookie cleared anyway */ }
    showLogin();
  });

  $('#adminTabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab]');
    if (!b) return;
    TAB = b.getAttribute('data-tab');
    $all('#adminTabs button').forEach(function (x) { x.classList.toggle('active', x === b); });
    renderTab(TAB);
  });

  function setTab(tab) {
    TAB = tab;
    $all('#adminTabs button').forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-tab') === tab); });
    renderTab(tab);
  }

  function renderTab(tab) {
    var c = $('#tabContent');
    if (tab === 'overview') return renderOverview(c);
    if (tab === 'projects') return renderProjects(c);
    if (tab === 'certificates') return renderCertificates(c);
    if (tab === 'skills') return renderSkills(c);
    if (tab === 'profile') return renderProfile(c);
    if (tab === 'resume') return renderResume(c);
    if (tab === 'messages') return renderMessages(c);
  }

  function pill(pub) {
    return '<span class="pill-status ' + (pub ? 'on' : 'off') + '">' + (pub ? 'Published' : 'Draft') + '</span>';
  }
  function progressHtml() {
    return '<div class="progress-wrap" id="upWrap"><div class="progress-track"><div class="progress-fill" id="upFill"></div></div><p class="hint" id="upLabel"></p></div>';
  }
  function setProgress(p) {
    var w = $('#upWrap'); if (!w) return;
    w.style.display = p === null ? 'none' : 'block';
    if (p !== null) { $('#upFill').style.width = p + '%'; $('#upLabel').textContent = 'Uploading… ' + p + '%'; }
  }

  /* ── Overview ── */
  async function renderOverview(c) {
    c.innerHTML = '<p class="muted">Loading statistics…</p>';
    try {
      var s = await api('/api/admin/stats');
      var v = s.visitors || { total: 0, today: 0, unique: 0, topPages: [] };
      var cards = [
        { tab: 'projects', num: s.projects, lbl: 'Projects' },
        { tab: 'certificates', num: s.publishedCerts + '/' + s.certificates, lbl: 'Certificates (published)' },
        { tab: 'skills', num: s.skills, lbl: 'Skills' },
        { tab: 'messages', num: s.unreadMessages + '/' + s.messages, lbl: 'Messages (unread)' },
        { tab: 'overview', num: v.today + ' / ' + v.total, lbl: 'Visitors today / total (' + v.unique + ' unique)' },
      ];
      var topPagesHtml = (v.topPages && v.topPages.length)
        ? '<div style="margin-top:1rem"><strong>Top pages</strong><ul style="margin-top:0.4rem;display:grid;gap:0.25rem">' + v.topPages.map(function (t) { return '<li>' + esc(t.path) + ' — ' + esc(t.count) + ' view' + (t.count === 1 ? '' : 's') + '</li>'; }).join('') + '</ul></div>'
        : '';
      var chartHtml = '';
      (function () {
        var byDate = {};
        (v.last7Days || []).forEach(function (d) { byDate[d.date] = d.count; });
        var days = [];
        var now = new Date();
        for (var i = 6; i >= 0; i--) {
          var d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
          var key = d.toISOString().slice(0, 10);
          days.push({ date: key, count: byDate[key] || 0, label: d.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' }), dayNum: String(d.getUTCDate()) });
        }
        var max = Math.max.apply(null, days.map(function (d) { return d.count; }).concat([1]));
        chartHtml = '<div style="margin-top:1.2rem"><strong>Visitors — last 7 days</strong>' +
          '<div class="visitor-chart" role="img" aria-label="Visitor bar chart for the last 7 days">' +
          days.map(function (d) {
            var h = d.count ? Math.max(10, Math.round((d.count / max) * 100)) : 3;
            return '<div class="vc-col" title="' + esc(d.date) + ': ' + d.count + ' views"><span class="vc-count">' + d.count + '</span><div class="vc-bar" style="height:' + h + '%"></div><span class="vc-label">' + esc(d.label) + '<br>' + esc(d.dayNum) + '</span></div>';
          }).join('') + '</div></div>';
      })();
      c.innerHTML = '<div class="stats-grid">' + cards.map(function (x) {
        return '<button type="button" class="card card-hover stat-card" data-go="' + x.tab + '"><div class="stat-num">' + esc(x.num) + '</div><div class="stat-lbl">' + esc(x.lbl) + '</div></button>';
      }).join('') + '</div>' +
        '<div class="card admin-note"><strong>How publishing works</strong><br>Content starts as a draft unless marked <em>Published</em>. The public site only ever shows published projects and certificates. Certificates appear instantly in the public catalog once published — no redeploy needed.' + topPagesHtml + chartHtml + '</div>';
      $all('[data-go]', c).forEach(function (b) { b.addEventListener('click', function () { setTab(b.getAttribute('data-go')); }); });
    } catch (e) { c.innerHTML = '<p class="form-error">' + esc(e.message) + '</p>'; }
  }

  /* ── Projects ── */
  var PROJECT_STATUSES = ['Completed', 'In Development', 'Prototype', 'Ongoing'];
  var emptyProject = { title: '', category: 'Other', description: '', longDescription: '', features: '', technologies: '', status: 'In Development', githubUrl: '', liveUrl: '', isPublished: true, isFeatured: false, order: 0 };
  async function renderProjects(c) {
    var items;
    try { items = await api('/api/admin/projects'); } catch (e) { c.innerHTML = '<p class="form-error">' + esc(e.message) + '</p>'; return; }
    var editingP = editing.project;
    var html = '<div class="section-bar"><h2>Projects (' + items.length + ')</h2>';
    if (!editingP) html += '<button class="btn btn-primary btn-sm" id="projAdd" type="button">+ Add project</button>';
    html += '</div>';
    if (editingP) {
      var v = editingP === 'new' ? emptyProject : Object.assign({}, editingP, { features: (editingP.features || []).join(', '), technologies: (editingP.technologies || []).join(', ') });
      html += projectForm(v, editingP !== 'new');
    } else {
      html += '<div class="admin-list">' + items.map(function (p) {
        return '<div class="card admin-row"><div class="grow"><p class="row-title">' + esc(p.title) + '</p><p class="row-sub">' + esc(p.category) + ' · ' + esc(p.status) + ' · ' + esc((p.technologies || []).join(', ')) + '</p></div>' + pill(p.isPublished) +
          '<button class="mini-btn" type="button" data-proj-edit="' + p._id + '">Edit</button>' +
          '<button class="mini-btn danger" type="button" data-proj-del="' + p._id + '" aria-label="Delete ' + esc(p.title) + '">Delete</button></div>';
      }).join('') + (items.length ? '' : '<p class="muted">No projects yet.</p>') + '</div>';
    }
    c.innerHTML = html;
    var addBtn = $('#projAdd');
    if (addBtn) addBtn.addEventListener('click', function () { editing.project = 'new'; renderTab('projects'); });
    $all('[data-proj-edit]', c).forEach(function (b) {
      b.addEventListener('click', function () {
        editing.project = items.find(function (x) { return x._id === b.getAttribute('data-proj-edit'); });
        renderTab('projects');
      });
    });
    $all('[data-proj-del]', c).forEach(function (b) {
      b.addEventListener('click', async function () {
        var p = items.find(function (x) { return x._id === b.getAttribute('data-proj-del'); });
        if (!(await confirmAction('Delete this project?', '“' + p.title + '” will be permanently removed.', 'Delete project'))) return;
        try { await api('/api/admin/projects/' + p._id, { method: 'DELETE' }); toast('Project deleted.'); renderTab('projects'); }
        catch (e) { toast(e.message, 'error'); }
      });
    });
    if (editingP) bindProjectForm(editingP !== 'new' ? editingP._id : null);
  }
  function projectForm(v, isEdit) {
    function f(id, label, val, extra) {
      return '<div><label for="' + id + '">' + label + '</label><input class="field" id="' + id + '" value="' + esc(val || '') + '" ' + (extra || '') + ' /></div>';
    }
    return '<form class="card admin-form" id="projForm"><h3 style="font-size:1.15rem">' + (isEdit ? 'Edit project' : 'Add project') + '</h3>' +
      '<div class="form-grid">' +
      f('pjTitle', 'Title *', v.title, 'required') +
      f('pjCat', 'Category', v.category) +
      '<div><label for="pjStatus">Status</label><select class="field" id="pjStatus">' + PROJECT_STATUSES.map(function (s) { return '<option ' + (s === v.status ? 'selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>' +
      f('pjOrder', 'Order (lower first)', v.order, 'type="number"') +
      '<div style="grid-column:1/-1"><label for="pjDesc">Short description</label><textarea class="field" id="pjDesc">' + esc(v.description) + '</textarea></div>' +
      '<div style="grid-column:1/-1"><label for="pjLong">Long description (blank line between paragraphs)</label><textarea class="field" id="pjLong">' + esc(v.longDescription) + '</textarea></div>' +
      '<div style="grid-column:1/-1">' + f('pjFeat', 'Features (comma separated)', v.features) + '</div>' +
      '<div style="grid-column:1/-1">' + f('pjTech', 'Technologies (comma separated)', v.technologies) + '</div>' +
      f('pjGh', 'GitHub URL (optional)', v.githubUrl, 'type="url" placeholder="https://github.com/…"') +
      f('pjLive', 'Live demo URL (optional)', v.liveUrl, 'type="url" placeholder="https://…"') +
      '<div style="grid-column:1/-1"><label for="pjImg">Cover image (PNG/JPG/WebP)</label><input class="field" id="pjImg" type="file" accept=".png,.jpg,.jpeg,.webp" /><p class="hint" id="pjImgHint">Optional — a styled placeholder is shown when empty.</p></div>' +
      '</div>' +
      '<div class="check-row"><label><input type="checkbox" id="pjPub" ' + (v.isPublished ? 'checked' : '') + '> Published</label>' +
      '<label><input type="checkbox" id="pjFeat2" ' + (v.isFeatured ? 'checked' : '') + '> Featured</label></div>' +
      progressHtml() +
      '<div style="display:flex;gap:0.6rem;flex-wrap:wrap"><button class="btn btn-primary btn-sm" type="submit" id="pjSubmit">' + (isEdit ? 'Save changes' : 'Add project') + '</button>' +
      '<button class="btn btn-ghost btn-sm" type="button" id="pjCancel">Cancel</button></div></form>';
  }
  function bindProjectForm(editId) {
    $('#pjCancel').addEventListener('click', function () { editing.project = null; renderTab('projects'); });
    $('#pjImg').addEventListener('change', function (e) {
      var f = e.target.files[0];
      if (f) $('#pjImgHint').textContent = 'Selected: ' + f.name;
    });
    $('#projForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var fd = new FormData();
      fd.append('title', $('#pjTitle').value); fd.append('category', $('#pjCat').value);
      fd.append('status', $('#pjStatus').value); fd.append('order', $('#pjOrder').value);
      fd.append('description', $('#pjDesc').value); fd.append('longDescription', $('#pjLong').value);
      fd.append('features', $('#pjFeat').value); fd.append('technologies', $('#pjTech').value);
      fd.append('githubUrl', $('#pjGh').value); fd.append('liveUrl', $('#pjLive').value);
      fd.append('isPublished', String($('#pjPub').checked)); fd.append('isFeatured', String($('#pjFeat2').checked));
      var img = $('#pjImg').files[0]; if (img) fd.append('image', img);
      var btn = $('#pjSubmit'); btn.disabled = true; setProgress(0);
      try {
        if (editId) await upload('PUT', '/api/admin/projects/' + editId, fd, setProgress);
        else await upload('POST', '/api/admin/projects', fd, setProgress);
        toast(editId ? 'Project updated.' : 'Project created.');
        editing.project = null; renderTab('projects');
      } catch (ex) { toast(ex.message, 'error'); btn.disabled = false; setProgress(null); }
    });
  }

  /* ── Certificates ── */
  var CERT_CATS = ['Programming', 'Java', 'Python', 'Web Development', 'Artificial Intelligence', 'Machine Learning', 'Cloud Computing', 'AWS', 'Cybersecurity', 'IoT', 'Embedded Systems', 'Database', 'Internship', 'Workshop', 'Symposium', 'Other'];
  async function renderCertificates(c) {
    var items;
    try { items = await api('/api/admin/certificates'); } catch (e) { c.innerHTML = '<p class="form-error">' + esc(e.message) + '</p>'; return; }
    var editingC = editing.cert;
    var html = '<div class="section-bar"><h2>Certificates (' + items.length + ')</h2>';
    if (!editingC) html += '<button class="btn btn-primary btn-sm" id="certAdd" type="button">+ Add certificate</button>';
    html += '</div>';
    if (editingC) {
      var v = editingC === 'new'
        ? { title: '', issuer: '', category: 'Other', issueDate: '', credentialId: '', description: '', verificationUrl: '', verificationStatus: 'Pending', isPublished: false, allowDownload: true }
        : Object.assign({}, editingC, { issueDate: editingC.issueDate ? String(editingC.issueDate).slice(0, 10) : '' });
      html += certForm(v, editingC !== 'new');
    } else if (!items.length) {
      html += '<div class="card empty-state"><h3>No certificates yet</h3><p>Add your first one — it stays private until you publish it.</p></div>';
    } else {
      html += '<div class="admin-list">' + items.map(function (x) {
        return '<div class="card admin-row"><div class="grow"><p class="row-title">' + esc(x.title) + '</p><p class="row-sub">' + esc(x.issuer) + ' · ' + esc(x.category) + ' · ' + fmtDate(x.issueDate) + ' · ' + esc(x.verificationStatus) + '</p></div>' + pill(x.isPublished) +
          '<button class="mini-btn" type="button" data-cert-preview="' + x._id + '">Preview</button>' +
          '<button class="mini-btn" type="button" data-cert-edit="' + x._id + '">Edit</button>' +
          '<button class="mini-btn" type="button" data-cert-toggle="' + x._id + '">' + (x.isPublished ? 'Unpublish' : 'Publish') + '</button>' +
          '<button class="mini-btn danger" type="button" data-cert-del="' + x._id + '" aria-label="Delete ' + esc(x.title) + '">Delete</button></div>';
      }).join('') + '</div>';
    }
    c.innerHTML = html;
    var addBtn = $('#certAdd');
    if (addBtn) addBtn.addEventListener('click', function () { editing.cert = 'new'; renderTab('certificates'); });
    $all('[data-cert-edit]', c).forEach(function (b) {
      b.addEventListener('click', function () { editing.cert = items.find(function (x) { return x._id === b.getAttribute('data-cert-edit'); }); renderTab('certificates'); });
    });
    $all('[data-cert-preview]', c).forEach(function (b) {
      b.addEventListener('click', function () {
        var x = items.find(function (i) { return i._id === b.getAttribute('data-cert-preview'); });
        var url = apiUrl(x.pdfUrl || x.imageUrl || '');
        if (url) window.open(url, '_blank', 'noreferrer');
      });
    });
    $all('[data-cert-toggle]', c).forEach(function (b) {
      b.addEventListener('click', async function () {
        var x = items.find(function (i) { return i._id === b.getAttribute('data-cert-toggle'); });
        try { await certPut(x._id, certToFormData(x, { isPublished: !x.isPublished })); toast(x.isPublished ? 'Certificate unpublished.' : 'Certificate published.'); renderTab('certificates'); }
        catch (e) { toast(e.message, 'error'); }
      });
    });
    $all('[data-cert-del]', c).forEach(function (b) {
      b.addEventListener('click', async function () {
        var x = items.find(function (i) { return i._id === b.getAttribute('data-cert-del'); });
        if (!(await confirmAction('Delete this certificate?', '“' + x.title + '” and its uploaded file will be permanently deleted. This cannot be undone.', 'Delete certificate'))) return;
        try { await api('/api/admin/certificates/' + x._id, { method: 'DELETE' }); toast('Certificate deleted.'); renderTab('certificates'); }
        catch (e) { toast(e.message, 'error'); }
      });
    });
    if (editingC) bindCertForm(editingC !== 'new' ? editingC._id : null, editingC !== 'new' ? editingC : null);
  }
  function certToFormData(cert, overrides) {
    var fd = new FormData();
    var vals = {
      title: cert.title, issuer: cert.issuer, category: cert.category,
      issueDate: cert.issueDate ? String(cert.issueDate).slice(0, 10) : '',
      credentialId: cert.credentialId || '', description: cert.description || '',
      verificationUrl: cert.verificationUrl || '', verificationStatus: cert.verificationStatus,
      isPublished: String(cert.isPublished), allowDownload: String(cert.allowDownload !== false),
    };
    Object.assign(vals, overrides || {});
    Object.keys(vals).forEach(function (k) { fd.append(k, vals[k]); });
    return fd;
  }
  function certPut(id, fd) { return upload('PUT', '/api/admin/certificates/' + id, fd, null); }
  function certForm(v, isEdit) {
    var cats = Array.from(new Set(CERT_CATS.concat([v.category])));
    function f(id, label, val, extra) {
      return '<div><label for="' + id + '">' + label + '</label><input class="field" id="' + id + '" value="' + esc(val || '') + '" ' + (extra || '') + ' /></div>';
    }
    return '<form class="card admin-form" id="certForm"><h3 style="font-size:1.15rem">' + (isEdit ? 'Edit certificate' : 'Add certificate') + '</h3>' +
      '<div class="form-grid">' +
      f('cfTitle', 'Certificate title', v.title, 'placeholder="Leave empty when uploading files — title comes from the filename"') +
      f('cfIssuer', 'Issuing organization *', v.issuer, 'required') +
      '<div><label for="cfCat">Category</label><select class="field" id="cfCat">' + cats.map(function (x) { return '<option ' + (x === v.category ? 'selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></div>' +
      f('cfDate', 'Issue date', v.issueDate, 'type="date"') +
      f('cfCred', 'Credential ID', v.credentialId) +
      '<div><label for="cfVStatus">Verification status</label><select class="field" id="cfVStatus">' + ['Verified', 'Pending', 'Unverified'].map(function (x) { return '<option ' + (x === v.verificationStatus ? 'selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div>' +
      '<div style="grid-column:1/-1">' + f('cfVUrl', 'Verification URL', v.verificationUrl, 'type="url" placeholder="https://… (optional)"') + '</div>' +
      '<div style="grid-column:1/-1"><label for="cfDesc">Description</label><textarea class="field" id="cfDesc">' + esc(v.description) + '</textarea></div>' +
      '<div><label for="cfFile">Certificate file (PDF or image)</label><input class="field" id="cfFile" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" ' + (isEdit ? '' : 'multiple') + ' /><p class="hint" id="cfFileHint">Max 10 MB each. ' + (isEdit ? 'Leave empty to keep the current file.' : 'Tip: select multiple files to create one certificate per file (title from filename; shared issuer/category/date; credential ID cleared).') + '</p></div>' +
      '<div><label for="cfThumb">Thumbnail image (optional)</label><input class="field" id="cfThumb" type="file" accept=".png,.jpg,.jpeg,.webp" /><p class="hint">Used on the public card. Defaults to the certificate image.</p></div>' +
      '</div>' +
      '<div class="check-row"><label><input type="checkbox" id="cfPub" ' + (v.isPublished ? 'checked' : '') + '> Published (visible publicly)</label>' +
      '<label><input type="checkbox" id="cfDl" ' + (v.allowDownload !== false ? 'checked' : '') + '> Allow visitors to download</label></div>' +
      progressHtml() +
      '<div style="display:flex;gap:0.6rem;flex-wrap:wrap"><button class="btn btn-primary btn-sm" type="submit" id="cfSubmit">' + (isEdit ? 'Save changes' : 'Add certificate') + '</button>' +
      '<button class="btn btn-ghost btn-sm" type="button" id="cfPreviewBtn">Preview before publishing</button>' +
      '<button class="btn btn-ghost btn-sm" type="button" id="cfCancel">Cancel</button></div></form>';
  }
  function bindCertForm(editId, current) {
    $('#cfFile').addEventListener('change', function (e) {
      var fs = e.target.files;
      if (fs && fs.length > 1) $('#cfFileHint').textContent = fs.length + ' files selected — one certificate will be created per file.';
      else if (fs && fs[0]) $('#cfFileHint').textContent = 'Selected: ' + fs[0].name;
    });
    $('#cfCancel').addEventListener('click', function () { editing.cert = null; renderTab('certificates'); });
    $('#cfPreviewBtn').addEventListener('click', function () {
      var file = $('#cfFile').files[0];
      var url = file ? URL.createObjectURL(file) : (current ? apiUrl(current.pdfUrl || current.imageUrl || '') : '');
      if (url) window.open(url, '_blank', 'noreferrer');
      else toast('Select a certificate file first, or save a draft to preview it.', 'error');
    });
    $('#certForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var hasFiles = ($('#cfFile').files || []).length > 0;
      if (!$('#cfTitle').value.trim() && !hasFiles) { toast('Enter a certificate title or choose a file.', 'error'); return; }
      var fd = new FormData();
      var titleVal = $('#cfTitle').value.trim();
      if (!titleVal && $('#cfFile').files[0]) titleVal = $('#cfFile').files[0].name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
      fd.append('title', titleVal); fd.append('issuer', $('#cfIssuer').value);
      fd.append('category', $('#cfCat').value); fd.append('issueDate', $('#cfDate').value);
      fd.append('credentialId', $('#cfCred').value); fd.append('verificationStatus', $('#cfVStatus').value);
      fd.append('verificationUrl', $('#cfVUrl').value); fd.append('description', $('#cfDesc').value);
      fd.append('isPublished', String($('#cfPub').checked)); fd.append('allowDownload', String($('#cfDl').checked));
      var file = $('#cfFile').files[0]; if (file) fd.append('file', file);
      var thumb = $('#cfThumb').files[0]; if (thumb) fd.append('thumbnail', thumb);
      var btn = $('#cfSubmit'); btn.disabled = true; setProgress(0);
      // Multi-file create: one certificate per selected file (shared fields,
      // title from filename, credential ID cleared). Sequential uploads with
      // overall progress; per-file errors are reported, others still save.
      var allFiles = Array.prototype.slice.call($('#cfFile').files || []);
      if (!editId && allFiles.length > 1) {
        var okCount = 0, failCount = 0, firstErr = '';
        for (var i = 0; i < allFiles.length; i++) {
          var mfd = new FormData();
          var fname = allFiles[i].name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
          mfd.append('title', fname || 'Untitled Certificate');
          mfd.append('issuer', $('#cfIssuer').value);
          mfd.append('category', $('#cfCat').value);
          mfd.append('issueDate', $('#cfDate').value);
          mfd.append('credentialId', '');
          mfd.append('verificationStatus', $('#cfVStatus').value);
          mfd.append('verificationUrl', $('#cfVUrl').value);
          mfd.append('description', $('#cfDesc').value);
          mfd.append('isPublished', String($('#cfPub').checked));
          mfd.append('allowDownload', String($('#cfDl').checked));
          mfd.append('file', allFiles[i]);
          try {
            await upload('POST', '/api/admin/certificates', mfd, function (p) {
              setProgress(Math.round(((i + p / 100) / allFiles.length) * 100));
            });
            okCount++;
          } catch (ex) { failCount++; if (!firstErr) firstErr = ex.message; }
        }
        setProgress(null); btn.disabled = false;
        if (okCount > 0) {
          toast('Created ' + okCount + ' certificate(s)' + (failCount ? ' — ' + failCount + ' failed: ' + firstErr : '.'));
          editing.cert = null; renderTab('certificates');
        } else {
          toast(firstErr || 'Upload failed.', 'error');
        }
        return;
      }
      try {
        if (editId) await upload('PUT', '/api/admin/certificates/' + editId, fd, setProgress);
        else await upload('POST', '/api/admin/certificates', fd, setProgress);
        toast(editId ? 'Certificate updated.' : 'Certificate added.');
        editing.cert = null; renderTab('certificates');
      } catch (ex) { toast(ex.message, 'error'); btn.disabled = false; setProgress(null); }
    });
  }

  /* ── Skills ── */
  async function renderSkills(c) {
    var items;
    try { items = await api('/api/admin/skills'); } catch (e) { c.innerHTML = '<p class="form-error">' + esc(e.message) + '</p>'; return; }
    var ed = editing.skill;
    var groups = {};
    items.forEach(function (s) { (groups[s.category] = groups[s.category] || []).push(s); });
    var html = '<form class="card admin-form" id="skillForm"><h3 style="font-size:1.15rem">' + (ed ? 'Edit skill' : 'Add skill') + '</h3>' +
      '<div class="form-grid">' +
      '<div><label for="skCat">Category *</label><input class="field" id="skCat" required value="' + esc(ed ? ed.category : '') + '" placeholder="Programming" /></div>' +
      '<div><label for="skName">Skill name *</label><input class="field" id="skName" required value="' + esc(ed ? ed.name : '') + '" /></div>' +
      '<div><label for="skIcon">Icon key</label><input class="field" id="skIcon" value="' + esc(ed ? (ed.icon || '') : '') + '" placeholder="react, python…" /></div>' +
      '<div><label for="skNote">Note (optional)</label><input class="field" id="skNote" value="' + esc(ed ? (ed.note || '') : '') + '" placeholder="No percentages needed" /></div>' +
      '<div><label for="skOrder">Order</label><input class="field" id="skOrder" type="number" value="' + (ed ? (ed.order || 0) : 0) + '" /></div>' +
      '</div><div style="display:flex;gap:0.6rem;flex-wrap:wrap"><button class="btn btn-primary btn-sm" type="submit">' + (ed ? 'Save skill' : 'Add skill') + '</button>' +
      (ed ? '<button class="btn btn-ghost btn-sm" type="button" id="skCancel">Cancel</button>' : '') + '</div></form>';
    html += '<div class="admin-list">' + Object.keys(groups).map(function (cat) {
      return '<h3 style="font-size:1.05rem;margin-top:0.6rem">' + esc(cat) + '</h3>' + groups[cat].map(function (s) {
        return '<div class="card admin-row"><div class="grow"><span class="row-title">' + esc(s.name) + '</span>' + (s.note ? '<span class="row-sub"> · ' + esc(s.note) + '</span>' : '') + (s.icon ? '<span class="row-sub"> [' + esc(s.icon) + ']</span>' : '') + '</div>' +
          '<button class="mini-btn" type="button" data-skill-edit="' + s._id + '">Edit</button>' +
          '<button class="mini-btn danger" type="button" data-skill-del="' + s._id + '" aria-label="Delete ' + esc(s.name) + '">Delete</button></div>';
      }).join('');
    }).join('') + (items.length ? '' : '<p class="muted">No skills yet — add your first above.</p>') + '</div>';
    c.innerHTML = html;
    if (ed) $('#skCancel').addEventListener('click', function () { editing.skill = null; renderTab('skills'); });
    $all('[data-skill-edit]', c).forEach(function (b) {
      b.addEventListener('click', function () { editing.skill = items.find(function (x) { return x._id === b.getAttribute('data-skill-edit'); }); renderTab('skills'); });
    });
    $all('[data-skill-del]', c).forEach(function (b) {
      b.addEventListener('click', async function () {
        var s = items.find(function (x) { return x._id === b.getAttribute('data-skill-del'); });
        if (!(await confirmAction('Delete this skill?', '“' + s.name + '” will be removed from ' + s.category + '.', 'Delete skill'))) return;
        try { await api('/api/admin/skills/' + s._id, { method: 'DELETE' }); toast('Skill deleted.'); renderTab('skills'); }
        catch (e) { toast(e.message, 'error'); }
      });
    });
    $('#skillForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var body = { category: $('#skCat').value.trim(), name: $('#skName').value.trim(), icon: $('#skIcon').value.trim(), note: $('#skNote').value.trim(), order: Number($('#skOrder').value) || 0 };
      try {
        if (ed) await api('/api/admin/skills/' + ed._id, { method: 'PUT', body: body });
        else await api('/api/admin/skills', { method: 'POST', body: body });
        toast(ed ? 'Skill updated.' : 'Skill added.');
        editing.skill = null; renderTab('skills');
      } catch (ex) { toast(ex.message, 'error'); }
    });
  }

  /* ── Profile ── */
  async function renderProfile(c) {
    var p;
    try { p = await api('/api/profile'); } catch (e) { c.innerHTML = '<p class="form-error">' + esc(e.message) + '</p>'; return; }
    function f(id, label, val, extra) {
      return '<div><label for="' + id + '">' + label + '</label><input class="field" id="' + id + '" value="' + esc(val || '') + '" ' + (extra || '') + ' /></div>';
    }
    function ta(id, label, val) {
      return '<div style="grid-column:1/-1"><label for="' + id + '">' + label + '</label><textarea class="field" id="' + id + '">' + esc(val || '') + '</textarea></div>';
    }
    c.innerHTML = '<form class="card admin-form" id="profileForm"><h3 style="font-size:1.15rem">Profile details</h3>' +
      '<div class="form-grid">' +
      f('pfName', 'Full name', p.name) + f('pfTitle', 'Professional title', p.title) +
      f('pfTag', 'Tagline', p.tagline) + f('pfCollege', 'College', p.college) +
      f('pfCourse', 'Course', p.course) + f('pfLoc', 'Location', p.location) +
      f('pfEmail', 'Email', p.email, 'type="email"') + f('pfPhone', 'Phone', p.phone) +
      f('pfGh', 'GitHub URL', p.githubUrl, 'type="url"') + f('pfLi', 'LinkedIn URL', p.linkedinUrl, 'type="url"') +
      f('pfYear', 'Academic year (optional)', p.academicYear) + f('pfGrad', 'Graduation year (optional)', p.graduationYear) +
      f('pfMarks', 'Marks / CGPA (optional)', p.marks) +
      '<div><label for="pfPhoto">Profile photo (PNG/JPG/WebP)</label><input class="field" id="pfPhoto" type="file" accept=".png,.jpg,.jpeg,.webp" /><p class="hint" id="pfPhotoHint">' + (p.photoUrl ? 'A photo is set — upload to replace it.' : 'No photo yet — the hero shows a placeholder.') + '</p></div>' +
      ta('pfIntro', 'Hero introduction', p.intro) +
      ta('pfAbout', 'About me', p.about) +
      ta('pfGoals', 'Career goals', p.goals) +
      '<div><label for="pfStr">Strengths (comma separated)</label><input class="field" id="pfStr" value="' + esc((p.strengths || []).join(', ')) + '" /></div>' +
      '<div><label for="pfInt">Interests (comma separated)</label><input class="field" id="pfInt" value="' + esc((p.interests || []).join(', ')) + '" /></div>' +
      '</div>' + progressHtml() +
      '<div><button class="btn btn-primary btn-sm" type="submit" id="pfSubmit">Save profile</button></div></form>';
    $('#pfPhoto').addEventListener('change', function (e) {
      var fl = e.target.files[0];
      if (fl) $('#pfPhotoHint').textContent = 'Selected: ' + fl.name;
    });
    $('#profileForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var fd = new FormData();
      var fields = { name: '#pfName', title: '#pfTitle', tagline: '#pfTag', college: '#pfCollege', course: '#pfCourse', location: '#pfLoc', email: '#pfEmail', phone: '#pfPhone', linkedinUrl: '#pfLi', githubUrl: '#pfGh', academicYear: '#pfYear', graduationYear: '#pfGrad', marks: '#pfMarks', intro: '#pfIntro', about: '#pfAbout', goals: '#pfGoals' };
      Object.keys(fields).forEach(function (k) { fd.append(k, $(fields[k]).value); });
      fd.append('strengths', JSON.stringify($('#pfStr').value.split(',').map(function (x) { return x.trim(); }).filter(Boolean)));
      fd.append('interests', JSON.stringify($('#pfInt').value.split(',').map(function (x) { return x.trim(); }).filter(Boolean)));
      var photo = $('#pfPhoto').files[0]; if (photo) fd.append('photo', photo);
      var btn = $('#pfSubmit'); btn.disabled = true; setProgress(0);
      try {
        await upload('PUT', '/api/admin/profile', fd, setProgress);
        toast('Profile updated. The public site now shows the new details.');
      } catch (ex) { toast(ex.message, 'error'); }
      btn.disabled = false; setProgress(null);
    });
  }

  /* ── Resume ── */
  async function renderResume(c) {
    var meta = { exists: false };
    try { meta = await api('/api/resume'); } catch (e) { /* ignore */ }
    c.innerHTML = '<div class="card admin-form" style="max-width:640px"><h3 style="font-size:1.15rem">Resume (PDF)</h3>' +
      '<p class="muted">' + (meta.exists
        ? 'Current: <strong style="color:var(--soft)">' + esc(meta.filename || 'resume') + '</strong> · updated ' + fmtDate(meta.updatedAt) + '. Uploading a new PDF replaces it everywhere.'
        : 'No resume uploaded yet — the site shows a friendly “check back soon” message.') + '</p>' +
      (meta.exists ? '<p><a href="' + esc(apiUrl('/api/resume/download')) + '" target="_blank" rel="noreferrer">Preview current resume</a></p>' : '') +
      '<form id="resumeForm"><div><label for="rsFile">New resume PDF (max 5 MB)</label><input class="field" id="rsFile" type="file" accept=".pdf" /></div>' +
      progressHtml() +
      '<div style="margin-top:1rem"><button class="btn btn-primary btn-sm" type="submit" id="rsBtn">' + (meta.exists ? 'Replace resume' : 'Upload resume') + '</button></div></form></div>';
    $('#resumeForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var file = $('#rsFile').files[0];
      if (!file) { toast('Choose a PDF file first.', 'error'); return; }
      var fd = new FormData(); fd.append('file', file);
      var btn = $('#rsBtn'); btn.disabled = true; setProgress(0);
      try {
        await upload('POST', '/api/admin/resume', fd, setProgress);
        toast('Resume uploaded. It is now live on the public site.');
        renderTab('resume');
      } catch (ex) { toast(ex.message, 'error'); btn.disabled = false; setProgress(null); }
    });
  }

  /* ── Messages ── */
  async function renderMessages(c) {
    var items;
    try { items = await api('/api/admin/messages'); } catch (e) { c.innerHTML = '<p class="form-error">' + esc(e.message) + '</p>'; return; }
    if (!items.length) { c.innerHTML = '<h2 style="font-size:1.3rem;margin-bottom:1rem">Contact messages (0)</h2><p class="muted">No messages yet. Submissions from the contact form will appear here.</p>'; return; }
    c.innerHTML = '<h2 style="font-size:1.3rem;margin-bottom:1rem">Contact messages (' + items.length + ')</h2><div class="admin-list">' +
      items.map(function (m) {
        return '<article class="card msg-card' + (m.isRead ? '' : ' unread') + '"><div class="msg-head"><div><strong>' + esc(m.name) + '</strong> <span class="muted">&lt;' + esc(m.email) + '&gt;</span>' +
          (!m.isRead ? '<span class="new-tag">New</span>' : '') +
          '<p class="muted" style="font-size:0.82rem">' + esc(m.subject || '(no subject)') + ' · ' + fmtDate(m.createdAt) + '</p></div>' +
          '<div style="display:flex;gap:0.5rem;flex-wrap:wrap"><button class="mini-btn" type="button" data-msg-read="' + m._id + '">' + (m.isRead ? 'Mark unread' : 'Mark read') + '</button>' +
          '<a class="mini-btn" href="mailto:' + esc(m.email) + '">Reply</a>' +
          '<button class="mini-btn danger" type="button" data-msg-del="' + m._id + '">Delete</button></div></div>' +
          '<p class="msg-body">' + esc(m.message) + '</p></article>';
      }).join('') + '</div>';
    $all('[data-msg-read]', c).forEach(function (b) {
      b.addEventListener('click', async function () {
        var m = items.find(function (x) { return x._id === b.getAttribute('data-msg-read'); });
        try { await api('/api/admin/messages/' + m._id, { method: 'PATCH', body: { isRead: !m.isRead } }); renderTab('messages'); }
        catch (e) { toast(e.message, 'error'); }
      });
    });
    $all('[data-msg-del]', c).forEach(function (b) {
      b.addEventListener('click', async function () {
        var m = items.find(function (x) { return x._id === b.getAttribute('data-msg-del'); });
        if (!(await confirmAction('Delete this message?', 'The message from ' + m.name + ' will be permanently deleted.', 'Delete message'))) return;
        try { await api('/api/admin/messages/' + m._id, { method: 'DELETE' }); toast('Message deleted.'); renderTab('messages'); }
        catch (e) { toast(e.message, 'error'); }
      });
    });
  }

  /* ── Boot: restore session if present ── */
  api('/api/admin/me').then(function (d) { showDash(d.admin); }).catch(function () { showLogin(); });
})();
