/* Vivekanandhan S. — vanilla JS portfolio (no frameworks).
   Data is fetched live from the Node/MongoDB API; nothing except the
   hero fallback copy is hardcoded. */
(function () {
  'use strict';

  /* ── API base: same API as the React site ─────────────────────
     - GitHub Pages (github.io)  → deployed Render backend
     - Vite/local dev (5173)     → local Express :5000 (proxied data via Atlas .env)
     - file:// preview           → deployed Render backend            */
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

  /* ── Helpers ───────────────────────────────────────────────── */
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
  function isPdf(url) { return /\.pdf($|\?)/i.test(url || ''); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var state = {
    profile: {
      name: 'Vivekanandhan S.', title: 'Aspiring Software Developer',
      tagline: 'Information Technology Student | Technology Enthusiast | Software Developer Fresher',
      intro: "Hello, I'm Vivekanandhan S., an aspiring software developer and Information Technology student passionate about building innovative software, exploring artificial intelligence, and developing real-world technology solutions.",
      college: 'Nandha College of Technology', course: 'Information Technology',
      location: 'Erode, Tamil Nadu, India', email: 'vivekanandhan20070101@gmail.com',
      phone: '+91 6383857933',
      linkedinUrl: 'https://www.linkedin.com/in/vivekanandhan-s-0bb7b3379/',
      githubUrl: 'https://github.com/vivekanandhan20070101-sys',
      strengths: [], interests: [],
    },
    skills: [], projects: [], certCount: null,
    certsById: {}, projectsById: {},
    certFilters: { search: '', category: '', issuer: '', year: '', status: '', sort: 'newest', page: 1 },
    certTotal: 0,
  };

  async function apiGet(path) {
    var res = await fetch(apiUrl(path), { credentials: 'include' });
    if (!res.ok) throw new Error('Request failed (' + res.status + ')');
    return res.json();
  }

  /* ── Header / mobile nav ───────────────────────────────────── */
  var header = $('#siteHeader');
  var navToggle = $('#navToggle');
  var navMenu = $('#navMenu');
  function onScrollHeader() { header.classList.toggle('scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();
  navToggle.addEventListener('click', function () {
    var open = navMenu.classList.toggle('open');
    header.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  navMenu.addEventListener('click', function (e) {
    if (e.target.closest('a')) { navMenu.classList.remove('open'); header.classList.remove('open'); navToggle.setAttribute('aria-expanded', 'false'); }
  });

  /* ── Reveal on scroll (skipped for reduced motion via CSS) ── */
  if ('IntersectionObserver' in window) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); revealObs.unobserve(en.target); } });
    }, { threshold: 0.12 });
    $all('.reveal').forEach(function (el) { revealObs.observe(el); });
  } else {
    $all('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ── Light Lines background (Vengeance UI adaptation) ─────── */
  if (window.initLightLines) window.initLightLines($('#lightLines'), { speedMultiplier: 0.7, lightsOpacity: 0.55, linesOpacity: 0.06 });

  /* ── Particle background (lightweight canvas, skill checklist:
        pauses off-screen/hidden, reduced-motion aware, fewer
        particles on small screens, DPR capped at 2) ────────── */
  (function particles() {
    var canvas = $('#particles'); if (!canvas) return;
    var ctx = canvas.getContext('2d'); if (!ctx) return;
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var COLORS = ['2,160,160', '255,189,101', '234,242,242'];
    var W = 0, H = 0, parts = [], raf = 0, visible = true, mouse = { x: 0.5, y: 0.5 };
    function build() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.max(1, W * dpr); canvas.height = Math.max(1, H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = W < 640 ? 55 : (W < 1024 ? 85 : 120);
      parts = [];
      for (var i = 0; i < count; i++) {
        parts.push({
          x: Math.random() * W, y: Math.random() * H,
          r: 0.8 + Math.random() * 1.9, c: COLORS[(Math.random() * COLORS.length) | 0],
          vx: (Math.random() - 0.5) * 0.12, vy: (Math.random() - 0.5) * 0.12,
          phase: Math.random() * Math.PI * 2, depth: 0.4 + Math.random() * 0.6,
        });
      }
    }
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      var ox = (mouse.x - 0.5) * 14, oy = (mouse.y - 0.5) * 10;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (!reduced) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < -6) p.x = W + 6; if (p.x > W + 6) p.x = -6;
          if (p.y < -6) p.y = H + 6; if (p.y > H + 6) p.y = -6;
        }
        var tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.001 + p.phase));
        ctx.beginPath();
        ctx.arc(p.x + ox * p.depth, p.y + oy * p.depth, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + p.c + ',' + (0.32 + 0.5 * tw).toFixed(3) + ')';
        ctx.shadowBlur = 6; ctx.shadowColor = 'rgba(' + p.c + ',0.8)';
        ctx.fill(); ctx.shadowBlur = 0;
      }
    }
    function frame(t) { raf = 0; if (!visible || document.hidden) return; draw(t); raf = requestAnimationFrame(frame); }
    function wake() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); }
    build();
    if (reduced) { draw(0); }
    else {
      new IntersectionObserver(function (es) {
        visible = es.some(function (e) { return e.isIntersecting; });
        if (visible) wake();
      }).observe(canvas);
      document.addEventListener('visibilitychange', wake);
      window.addEventListener('pointermove', function (e) {
        mouse.x = e.clientX / Math.max(1, window.innerWidth);
        mouse.y = e.clientY / Math.max(1, window.innerHeight);
      }, { passive: true });
      wake();
    }
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { build(); if (reduced) draw(0); else wake(); }, 180); }, { passive: true });
  })();

  /* ── Profile rendering (all [data-profile] fill from API) ──── */
  function renderProfile() {
    var p = state.profile;
    $all('[data-profile]').forEach(function (el) {
      var v = p[el.getAttribute('data-profile')];
      if (v) el.textContent = v;
      else if (el.getAttribute('data-profile') === 'academicYear' || el.getAttribute('data-profile') === 'graduationYear' || el.getAttribute('data-profile') === 'marks') el.textContent = '—';
    });
    $all('[data-profile-href]').forEach(function (el) { var v = p[el.getAttribute('data-profile-href')]; if (v) el.setAttribute('href', v); });
    $all('[data-profile-mail]').forEach(function (el) { el.setAttribute('href', 'mailto:' + p.email); });
    $all('[data-profile-phone]').forEach(function (el) { el.setAttribute('href', 'tel:' + String(p.phone || '').replace(/\s/g, '')); });
    if (p.about) $('#aboutText').textContent = p.about;
    if (p.goals) $('#factGoals').textContent = p.goals;
    if (p.strengths && p.strengths.length) $('#factStrengths').textContent = p.strengths.join(' · ');
    if (p.interests && p.interests.length) $('#factInterests').textContent = p.interests.join(' · ');
    if (p.course && p.college) {
      var edu = "I'm studying " + p.course + ' at ' + p.college + ', ' + (String(p.location || '').split(',').slice(-2).join(',').trim()) + '.';
      $('#factEducation').textContent = edu;
      $('#eduBlurb').textContent = "I'm studying " + p.course + ', building strong foundations in programming, web development, databases, networks and emerging technologies such as AI and IoT.';
      $('#footerBlurb').textContent = "I'm studying " + p.course + ' at ' + p.college + ', building secure, useful software with AI, IoT and modern web technology.';
    }
    var img = $('#profilePhoto');
    if (p.photoUrl) {
      img.src = apiUrl(p.photoUrl);
      img.hidden = false;
      $('#photoPlaceholder').hidden = true;
      img.onerror = function () { img.hidden = true; $('#photoPlaceholder').hidden = false; };
    }
    renderContactChannels();
  }

  var ICONS = {
    mail: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
    phone: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    pin: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    github: '<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 1.28.41.88.78 1.86 0 1.34-.01.3.2.67.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>',
    linkedin: '<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.7-2 4 0 4.7 2.6 4.7 6V21h-4v-5.5c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9V21H9z"/></svg>',
    external: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/></svg>',
    award: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.5 13 17 22l-5-3-5 3 1.5-9"/></svg>',
    file: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>',
    check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    clock: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
    eye: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>',
    hammer: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 12-8.5 8.5a2.12 2.12 0 1 1-3-3L12 9"/><path d="M17.64 15 22 10.64"/><path d="m20.91 11.7-1.25-1.44c-.6-.7-.98-1.54-1.08-2.44L18.2 4.5a2.12 2.12 0 0 0-1.2-1.5L13.5 1.5a2.12 2.12 0 0 0-1.5 1.2l-1.5 3.5"/></svg>',
  };

  function renderContactChannels() {
    var p = state.profile;
    var rows = [
      { icon: ICONS.mail, label: 'Email', value: p.email, href: 'mailto:' + p.email },
      { icon: ICONS.phone, label: 'Phone', value: p.phone, href: 'tel:' + String(p.phone || '').replace(/\s/g, '') },
      { icon: ICONS.pin, label: 'Location', value: p.location },
      { icon: ICONS.github, label: 'GitHub', value: 'vivekanandhan20070101-sys', href: p.githubUrl },
      { icon: ICONS.linkedin, label: 'LinkedIn', value: 'Vivekanandhan S.', href: p.linkedinUrl },
    ];
    $('#contactChannels').innerHTML = rows.map(function (r) {
      var val = r.href
        ? '<a class="channel-value" href="' + esc(r.href) + '"' + (/^https?:/.test(r.href) ? ' target="_blank" rel="noreferrer"' : '') + '>' + esc(r.value) + '</a>'
        : '<span class="channel-value">' + esc(r.value) + '</span>';
      return '<div class="card channel card-hover"><span class="fact-icon teal">' + r.icon + '</span><div><small>' + esc(r.label) + '</small>' + val + '</div></div>';
    }).join('');
  }

  /* ── Skills (grouped chips; wrap, never clip) ──────────────── */
  function renderSkills() {
    var grid = $('#skillsGrid');
    if (!state.skills.length) { grid.innerHTML = '<p class="loading-text">Skill information will appear here once added.</p>'; return; }
    var groups = {};
    state.skills.forEach(function (s) { (groups[s.category] = groups[s.category] || []).push(s); });
    grid.innerHTML = Object.keys(groups).map(function (cat) {
      var chips = groups[cat].map(function (s) {
        return '<li class="chip" title="' + esc(s.note || s.name) + '"><span class="chip-dot" aria-hidden="true"></span>' + esc(s.name) + (s.note ? '<span class="chip-note">· ' + esc(s.note) + '</span>' : '') + '</li>';
      }).join('');
      return '<article class="card card-hover"><div class="skill-cat-head"><h3>' + esc(cat) + '</h3></div><ul class="chips">' + chips + '</ul></article>';
    }).join('');
  }

  /* ── Projects ──────────────────────────────────────────────── */
  var STATUS_CLASS = { Completed: 'teal', Prototype: 'teal', 'In Development': 'gold', Ongoing: 'gold' };
  function statusBadge(status) {
    var cls = STATUS_CLASS[status] || 'gold';
    return '<span class="badge ' + cls + '"><span class="badge-dot" aria-hidden="true"></span>' + esc(status || 'In Development') + '</span>';
  }
  function renderProjects() {
    var grid = $('#projectsGrid');
    if (!state.projects.length) { grid.innerHTML = '<p class="loading-text">Projects will appear here once published from the admin dashboard.</p>'; return; }
    grid.innerHTML = state.projects.map(function (p) {
      state.projectsById[p._id] = p;
      var techs = (p.technologies || []).slice(0, 6).map(function (t) { return '<li class="tech-chip">' + esc(t) + '</li>'; }).join('');
      if ((p.technologies || []).length > 6) techs += '<li class="tech-chip more" title="' + esc((p.technologies || []).join(', ')) + '">+' + ((p.technologies || []).length - 6) + ' more</li>';
      var media = (p.imageUrl
        ? '<img src="' + esc(apiUrl(p.imageUrl)) + '" alt="' + esc(p.title) + ' preview" loading="lazy" onerror="this.remove()" />'
        : '') +
        '<div><p class="media-title">' + esc(p.title.split(' ').slice(0, 2).join(' ')) + '<span class="media-cat">' + esc(p.category) + '</span></p></div>' + statusBadge(p.status);
      var links = '';
      if (p.githubUrl) links += '<a class="icon-btn" href="' + esc(p.githubUrl) + '" target="_blank" rel="noreferrer" aria-label="' + esc(p.title) + ' on GitHub">' + ICONS.github + '</a>';
      if (p.liveUrl) links += '<a class="icon-btn" href="' + esc(p.liveUrl) + '" target="_blank" rel="noreferrer" aria-label="' + esc(p.title) + ' live demo">' + ICONS.external + '</a>';
      if (!p.githubUrl && !p.liveUrl) links += '<span class="project-note">' + ICONS.hammer + 'Links added when public</span>';
      return '<article class="card card-hover project-card">' +
        '<div class="project-media">' + media + '</div>' +
        '<div class="project-body"><p class="project-cat">' + esc(p.category) + '</p>' +
        '<h3><button type="button" data-project-open="' + esc(p._id) + '">' + esc(p.title) + '</button></h3>' +
        '<p class="project-desc">' + esc(p.description) + '</p>' +
        '<ul class="tech-list" aria-label="Technologies">' + techs + '</ul>' +
        '<div class="project-actions"><button class="btn btn-primary btn-sm" type="button" data-project-open="' + esc(p._id) + '">View Details</button>' + links + '</div>' +
        '</div></article>';
    }).join('');
  }

  /* Project details dialog */
  var projectDialog = $('#projectDialog');
  function openProject(id) {
    var p = state.projectsById[id]; if (!p) return;
    $('#projectDialogTitle').textContent = p.title;
    $('#projectDialogSub').textContent = (p.category || '') + ' · ' + (p.status || '');
    var isIot = /landslide/i.test(p.title || '') || /educational prototype/i.test(p.longDescription || p.description || '');
    var html = '';
    if (p.imageUrl) html += '<img class="project-hero-img" src="' + esc(apiUrl(p.imageUrl)) + '" alt="' + esc(p.title) + ' preview" onerror="this.remove()" />';
    html += '<p>' + esc(p.description) + '</p>';
    if (isIot) html += '<p class="notice"><strong>Educational prototype notice:</strong> this hardware project demonstrates environmental monitoring and local warning concepts for learning purposes. It is <strong>not</strong> a certified landslide prediction system and should not be relied upon for safety decisions.</p>';
    (p.longDescription || '').split(/\n{2,}/).filter(Boolean).forEach(function (para) { html += '<p style="margin-top:1rem">' + esc(para) + '</p>'; });
    if ((p.features || []).length) {
      html += '<h3>Key features</h3><ul class="feat">' + p.features.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>';
    }
    if ((p.technologies || []).length) {
      html += '<h3>Technology</h3><ul class="tech-list">' + p.technologies.map(function (t) { return '<li class="tech-chip">' + esc(t) + '</li>'; }).join('') + '</ul>';
    }
    html += '<div class="project-actions" style="margin-top:1.4rem">';
    if (p.githubUrl) html += '<a class="btn btn-primary btn-sm" href="' + esc(p.githubUrl) + '" target="_blank" rel="noreferrer">View on GitHub</a>';
    if (p.liveUrl) html += '<a class="btn btn-gold-outline btn-sm" href="' + esc(p.liveUrl) + '" target="_blank" rel="noreferrer">Live Demo</a>';
    if (!p.githubUrl && !p.liveUrl) html += '<span class="project-note">' + ICONS.hammer + 'Repository/demo links will be published when public.</span>';
    html += '</div>';
    $('#projectDialogBody').innerHTML = html;
    if (typeof projectDialog.showModal === 'function') projectDialog.showModal(); else projectDialog.setAttribute('open', '');
  }
  $('#projectClose').addEventListener('click', function () { projectDialog.close(); });
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-project-open]');
    if (btn) openProject(btn.getAttribute('data-project-open'));
  });

  /* ── Certificates (search / dynamic filters / sort / load-more) ── */
  var certGrid = $('#certGrid'), certEmpty = $('#certEmpty'), certCount = $('#certCount');
  var LIMIT = 12;
  function certCard(c) {
    state.certsById[c._id] = c;
    var thumb = c.thumbnailUrl || (!isPdf(c.imageUrl) ? c.imageUrl : '');
    var verified = c.verificationStatus === 'Verified';
    var badge = '<span class="badge cert-badge ' + (verified ? 'teal' : 'gold') + '">' + (verified ? ICONS.check : ICONS.clock) + esc(c.verificationStatus || 'Pending') + '</span>';
    var media = (thumb
      ? '<img src="' + esc(apiUrl(thumb)) + '" alt="Certificate: ' + esc(c.title) + '" loading="lazy" onerror="this.remove()" />'
      : '<span class="media-icon">' + (isPdf(c.pdfUrl || c.imageUrl) ? ICONS.file : ICONS.award) + '</span>') + badge;
    var meta = '<div class="row"><dt>Issued</dt><dd>' + esc(fmtDate(c.issueDate)) + '</dd></div>' +
      (c.credentialId ? '<div class="row"><dt>Credential ID</dt><dd class="mono" title="' + esc(c.credentialId) + '">' + esc(c.credentialId) + '</dd></div>' : '');
    return '<article class="card card-hover cert-card"><div class="cert-media">' + media + '</div>' +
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
    var errEl = $('#certError');
    try {
      var data = await apiGet('/api/certificates?' + params.toString());
      state.certTotal = data.total;
      certCount.textContent = data.total + ' certificate' + (data.total === 1 ? '' : 's') + ' found';
      var html = data.data.map(certCard).join('');
      if (reset) certGrid.innerHTML = html; else certGrid.insertAdjacentHTML('beforeend', html);
      var hasFilters = f.search || f.category || f.issuer || f.year || f.status;
      certEmpty.hidden = data.total !== 0;
      $('#certEmptyText').textContent = !hasFilters
        ? 'Certificates will appear here as they are earned and published.'
        : 'No certificates match your current search and filters. Try clearing them to see everything.';
      $('#certLoadMore').hidden = !(f.page < data.pages);
      errEl.hidden = true;
    } catch (e) {
      errEl.textContent = 'Certificates could not be loaded right now. Please try again shortly.';
      errEl.hidden = false;
    }
  }
  function bindCertControls() {
    var debounce;
    $('#certSearch').addEventListener('input', function (e) {
      clearTimeout(debounce);
      var v = e.target.value;
      debounce = setTimeout(function () { state.certFilters.search = v; loadCertificates(true); }, 300);
    });
    [['#fltCategory', 'category'], ['#fltIssuer', 'issuer'], ['#fltYear', 'year'], ['#fltStatus', 'status'], ['#fltSort', 'sort']].forEach(function (pair) {
      $(pair[0]).addEventListener('change', function (e) { state.certFilters[pair[1]] = e.target.value; loadCertificates(true); });
    });
    $('#certReset').addEventListener('click', function () {
      state.certFilters = { search: '', category: '', issuer: '', year: '', status: '', sort: 'newest', page: 1 };
      $('#certSearch').value = ''; $('#fltCategory').value = ''; $('#fltIssuer').value = ''; $('#fltYear').value = ''; $('#fltStatus').value = ''; $('#fltSort').value = 'newest';
      loadCertificates(true);
    });
    $('#certLoadMore').addEventListener('click', function () { state.certFilters.page += 1; loadCertificates(false); });
  }
  async function loadCertFilterOptions() {
    var results = await Promise.allSettled([apiGet('/api/certificates/categories'), apiGet('/api/certificates/issuers'), apiGet('/api/certificates/years')]);
    function fill(sel, vals) {
      var el = $(sel); if (!el) return;
      vals.forEach(function (v) { var o = document.createElement('option'); o.value = String(v); o.textContent = String(v); el.appendChild(o); });
    }
    if (results[0].status === 'fulfilled') fill('#fltCategory', results[0].value);
    if (results[1].status === 'fulfilled') fill('#fltIssuer', results[1].value);
    if (results[2].status === 'fulfilled') fill('#fltYear', results[2].value);
  }

  /* Certificate preview dialog */
  var certDialog = $('#certDialog'), zoom = 1, currentCert = null;
  function openCert(id) {
    var c = state.certsById[id]; if (!c) return;
    currentCert = c; zoom = 1;
    $('#zoomLabel').textContent = '100%';
    $('#zoomOut').hidden = $('#zoomIn').hidden = false;
    $('#certDialogTitle').textContent = c.title;
    $('#certDialogSub').textContent = c.issuer + ' · ' + fmtDate(c.issueDate) + (c.verificationStatus === 'Verified' ? ' · Verified' : '');
    var body = $('#certDialogBody');
    var pdf = isPdf(c.pdfUrl) || isPdf(c.imageUrl);
    var fileUrl = apiUrl(c.pdfUrl || c.imageUrl || '');
    if (pdf) { body.innerHTML = '<iframe title="Certificate PDF: ' + esc(c.title) + '" src="' + esc(fileUrl) + '"></iframe>'; $('#zoomOut').hidden = $('#zoomIn').hidden = true; }
    else if (c.imageUrl) { body.innerHTML = '<img id="certPreviewImg" src="' + esc(fileUrl) + '" alt="Certificate: ' + esc(c.title) + '" onerror="this.replaceWith(Object.assign(document.createElement(\'p\'),{className:\'muted\',textContent:\'Preview unavailable — the source file could not be loaded.\'}))" />'; }
    else { body.innerHTML = '<p class="muted" style="text-align:center;padding:3rem 0">No preview file is attached to this certificate yet.</p>'; }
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
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-cert-open]');
    if (btn) openCert(btn.getAttribute('data-cert-open'));
  });
  function setZoom(z) {
    zoom = Math.max(0.5, Math.min(3, Math.round(z * 100) / 100));
    $('#zoomLabel').textContent = Math.round(zoom * 100) + '%';
    var img = $('#certPreviewImg'); if (img) img.style.transform = 'scale(' + zoom + ')';
  }
  $('#zoomIn').addEventListener('click', function () { setZoom(zoom + 0.25); });
  $('#zoomOut').addEventListener('click', function () { setZoom(zoom - 0.25); });
  $('#certClose').addEventListener('click', function () { certDialog.close(); });
  $('#certFullscreen').addEventListener('click', function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else certDialog.requestFullscreen && certDialog.requestFullscreen().catch(function () {});
  });
  certDialog.addEventListener('click', function (e) { if (e.target === certDialog) certDialog.close(); });

  /* ── Resume ────────────────────────────────────────────────── */
  async function loadResume() {
    var card = $('#resumeCard');
    try {
      var meta = await apiGet('/api/resume');
      $all('[data-resume-link]').forEach(function (a) {
        a.href = apiUrl('/api/resume/download');
        if (meta.exists) a.removeAttribute('data-resume-fallback');
      });
      var label = $('[data-resume-label]'); if (label && meta.exists) label.textContent = 'Download Resume';
      var navLi = $('.nav-resume-li'); if (navLi && meta.exists) navLi.hidden = false;
      if (!meta.exists) {
        card.innerHTML = '<span class="resume-icon">' + ICONS.file + '</span><h3>' + esc(state.profile.name) + ' — Resume (PDF)</h3>' +
          '<p class="muted">No resume has been uploaded yet. Please check back soon — or reach me directly at <a href="mailto:' + esc(state.profile.email) + '">' + esc(state.profile.email) + '</a>.</p>' +
          '<a class="btn btn-primary" href="#contact">Contact Me Instead</a>';
        return;
      }
      card.innerHTML = '<span class="resume-icon">' + ICONS.file + '</span><h3>' + esc(state.profile.name) + ' — Resume (PDF)</h3>' +
        '<p class="muted">' + esc(meta.filename || 'Resume') + ' · updated ' + esc(fmtDate(meta.updatedAt)) + (meta.size ? ' · ' + Math.round(meta.size / 1024) + ' KB' : '') + '</p>' +
        '<iframe class="resume-frame" title="Resume preview" src="' + esc(apiUrl('/api/resume/download')) + '#toolbar=0"></iframe>' +
        '<a class="btn btn-primary" href="' + esc(apiUrl('/api/resume/download')) + '" download>Download Resume</a>';
    } catch (e) {
      card.innerHTML = '<p class="muted">Resume information could not be loaded right now.</p>';
    }
  }

  /* ── Contact form ──────────────────────────────────────────── */
  $('#contactForm').addEventListener('submit', async function (e) {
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
      var res = await fetch(apiUrl('/api/contact'), {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
      ok.textContent = data.message || 'Message received. Thank you!';
      ok.hidden = false;
      e.target.reset();
    } catch (ex) {
      err.textContent = ex.message || 'Something went wrong. Please try again.';
      err.hidden = false;
    } finally { btn.disabled = false; btn.textContent = 'Send Message'; }
  });

  /* ── Chatbot (rule-based, live data only) ──────────────────── */
  var chatFab = $('#chatFab'), chatPanel = $('#chatPanel'), chatMessages = $('#chatMessages'), chatBusy = false;
  function addBubble(from, text) {
    var d = document.createElement('div');
    d.className = 'bubble ' + from; d.textContent = text;
    chatMessages.appendChild(d);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return d;
  }
  function chatAnswer(raw) {
    var q = raw.toLowerCase(), p = state.profile;
    var byCat = {};
    state.skills.forEach(function (s) { (byCat[s.category] = byCat[s.category] || []).push(s.name); });
    if (/(who is|about|introduce|yourself|vivek)/.test(q)) {
      return p.name + ' is an ' + p.title + ' and ' + p.course + ' student at ' + p.college + ', ' + p.location + '. ' + (p.intro || '');
    }
    if (/(skill|technolog|stack|programming|know|language)/.test(q)) {
      if (!state.skills.length) return "I don't have skill details in the portfolio data yet. Please contact " + p.name + ' directly.';
      return 'His skills include — ' + Object.keys(byCat).map(function (c) { return c + ': ' + byCat[c].join(', '); }).join(' · ') + '.';
    }
    if (/(project|built|developed|work on|portfolio)/.test(q)) {
      if (!state.projects.length) return 'No projects are published in the portfolio data yet.';
      return 'He has worked on: ' + state.projects.map(function (x) { return x.title + ' (' + x.status + ')'; }).join('; ') + '. Open the Projects section for details.';
    }
    if (/(contact|email|phone|reach|call|message)/.test(q)) return 'You can reach him at ' + p.email + ' or ' + p.phone + '. The contact form on this page also works.';
    if (/(certificate|certification|credential)/.test(q)) {
      if (state.certCount === null) return 'Certificate counts are loading — please check the Certificates section of this page.';
      return state.certCount > 0
        ? 'Yes — ' + state.certCount + ' published certificate' + (state.certCount === 1 ? '' : 's') + ' ' + (state.certCount === 1 ? 'is' : 'are') + ' available in the Certificates section, where you can search, filter and preview them.'
        : 'No certificates have been published yet. Earned certificates will appear in the Certificates section as they are added.';
    }
    if (/(education|college|study|studying|course|degree)/.test(q)) {
      return 'He studies ' + p.course + ' at ' + p.college + ', ' + p.location + (p.academicYear ? ' (' + p.academicYear + ')' : '') + (p.graduationYear ? '. Graduation year: ' + p.graduationYear : '') + '.';
    }
    if (/(resume|cv)/.test(q)) return 'The Resume section on this page has the download button whenever a resume PDF has been uploaded.';
    if (/(github|linkedin|social)/.test(q)) return 'GitHub: ' + p.githubUrl + ' · LinkedIn: ' + p.linkedinUrl;
    if (/(hi|hello|hey)\b/.test(q)) return 'Hello! Ask me about his skills, projects, education or contact details.';
    return "I don't have that information in this portfolio. You can ask " + p.name + ' directly at ' + p.email + '.';
  }
  function chatSend(text) {
    text = (text || '').trim();
    if (!text || chatBusy) return;
    addBubble('user', text);
    chatBusy = true;
    var thinking = addBubble('bot', 'Thinking…');
    setTimeout(function () {
      thinking.textContent = chatAnswer(text);
      chatMessages.scrollTop = chatMessages.scrollHeight;
      chatBusy = false;
    }, 450);
  }
  var chatOpened = false;
  chatFab.addEventListener('click', function () {
    var open = chatPanel.hidden;
    chatPanel.hidden = !open;
    chatFab.setAttribute('aria-expanded', String(open));
    if (open && !chatOpened) {
      chatOpened = true;
      addBubble('bot', 'Hi! I\'m Vivek Assistant. Ask me about ' + state.profile.name.split(' ')[0] + "'s skills, projects, education or how to contact him.");
      apiGet('/api/certificates?limit=1').then(function (d) { state.certCount = d.total; }).catch(function () {});
      var quick = ['Who is Vivekanandhan?', 'What are his skills?', 'His projects?', 'How to contact him?', 'Certificates?'];
      $('#chatQuick').innerHTML = quick.map(function (q) { return '<button type="button" data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('');
    }
    if (open) $('#chatInput').focus();
  });
  $('#chatQuick').addEventListener('click', function (e) {
    var b = e.target.closest('[data-q]');
    if (b) chatSend(b.getAttribute('data-q'));
  });
  $('#chatForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('#chatInput').value;
    $('#chatInput').value = '';
    chatSend(v);
  });

  $('#toTop').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  $('#year').textContent = String(new Date().getFullYear());

  /* ── Boot: load dynamic data ───────────────────────────────── */
  bindCertControls();
  loadCertFilterOptions();
  loadCertificates(true);
  loadResume();
  Promise.allSettled([apiGet('/api/profile'), apiGet('/api/skills'), apiGet('/api/projects')]).then(function (results) {
    if (results[0].status === 'fulfilled' && results[0].value && results[0].value.name) {
      state.profile = Object.assign({}, state.profile, results[0].value);
    }
    if (results[1].status === 'fulfilled' && Array.isArray(results[1].value)) state.skills = results[1].value;
    if (results[2].status === 'fulfilled' && Array.isArray(results[2].value)) state.projects = results[2].value;
    renderProfile(); renderSkills(); renderProjects();
  });
})();
