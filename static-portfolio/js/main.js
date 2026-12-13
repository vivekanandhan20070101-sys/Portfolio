/* Vanilla portfolio shell: nav, reveal animations, particles +
   Light Lines backgrounds, profile/skills/resume rendering, chatbot.
   Feature modules (projects/certificates/contact/analytics) are in
   their own files and register renderers on window. */
(function () {
  'use strict';
  var P = window.PortfolioAPI;
  if (!P) return;
  var esc = P.esc, fmtDate = P.fmtDate, apiUrl = P.apiUrl, apiGet = P.apiGet;
  var $ = P.$, $all = P.$all, state = P.state;

  /* ── Header / mobile nav ───────────────────────────────────── */
  var header = $('#siteHeader');
  var navToggle = $('#navToggle');
  var navMenu = $('#navMenu');
  if (header) {
    var scrollProgress = $('#scrollProgress');
    function onScrollHeader() {
      header.classList.toggle('scrolled', window.scrollY > 24);
      if (scrollProgress) {
        var doc = document.documentElement;
        var max = doc.scrollHeight - doc.clientHeight;
        scrollProgress.style.width = (max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0) + '%';
      }
    }
    window.addEventListener('scroll', onScrollHeader, { passive: true });
    onScrollHeader();
  }
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      var open = navMenu.classList.toggle('open');
      if (header) header.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    navMenu.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        navMenu.classList.remove('open');
        if (header) header.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ── Spotlight hover (cursor-tracked glow on cards) ────────── */
  if (window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.addEventListener('pointermove', function (e) {
      var card = e.target.closest && e.target.closest('.card-hover');
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
      card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
    }, { passive: true });
  }

  /* ── Tilt FX + magnetic buttons (fine pointer only) ────────── */
  if (window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.addEventListener('pointermove', function (e) {
      if (!e.target.closest) return;
      var card = e.target.closest('[data-tilt]');
      if (card) {
        var r = card.getBoundingClientRect();
        var rx = (e.clientX - r.left) / r.width;
        var ry = (e.clientY - r.top) / r.height;
        card.style.transform = 'perspective(900px) rotateX(' + ((0.5 - ry) * 7).toFixed(2) + 'deg) rotateY(' + ((rx - 0.5) * 7).toFixed(2) + 'deg) translateY(-4px)';
      }
      var mag = e.target.closest('.magnetic');
      if (mag) {
        var br = mag.getBoundingClientRect();
        var mx = (e.clientX - (br.left + br.width / 2)) / br.width;
        var my = (e.clientY - (br.top + br.height / 2)) / br.height;
        mag.style.transform = 'translate(' + (mx * 10).toFixed(1) + 'px,' + (my * 8 - 2).toFixed(1) + 'px)';
      }
    }, { passive: true });
    document.addEventListener('pointerout', function (e) {
      function clear(sel) {
        var el = e.target.closest && e.target.closest(sel);
        if (el && !(e.relatedTarget && el.contains(e.relatedTarget))) el.style.transform = '';
      }
      clear('[data-tilt]');
      clear('.magnetic');
    });
  }

  /* ── Animated stat counters (hero strip) ───────────────────── */
  function animateStat(el, target) {
    if (!el) return;
    target = Number(target) || 0;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = String(target); return; }
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var t = Math.min(1, (ts - start) / 900);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ── Reveal on scroll (CSS disables for reduced motion) ────── */
  if ('IntersectionObserver' in window) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); revealObs.unobserve(en.target); } });
    }, { threshold: 0.12 });
    $all('.reveal').forEach(function (el) { revealObs.observe(el); });
  } else {
    $all('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ── Preloader intro (min display, then fade out; CSS also
        auto-hides as a safety fallback if JS is slow) ────────── */
  (function initPreloader() {
    var p = $('#preloader');
    if (!p) return;
    // The inline splash script wires the "Open My Portfolio" button and a
    // 2.8s auto-enter fallback; here we enter as soon as the page has
    // loaded (min 750ms) so the gated hero entrance plays right away.
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var minWait = reduced ? 0 : 750;
    var start = Date.now(), done = false;
    function hide() {
      if (done) return; done = true;
      var wait = Math.max(0, minWait - (Date.now() - start));
      setTimeout(function () {
        if (typeof window.__enterPortfolio === 'function') window.__enterPortfolio();
        else { document.body.classList.add('loaded'); p.classList.add('done'); setTimeout(function () { p.remove(); }, 650); }
      }, wait);
    }
    if (document.readyState === 'complete') hide();
    else window.addEventListener('load', hide, { once: true });
    setTimeout(hide, 2600);
  })();

  /* ── Glass dock scroll-spy (active section highlighting) ───── */
  (function dockSpy() {
    var items = $all('.dock-item[data-dock]');
    if (!items.length) return;
    function setActive(key) {
      items.forEach(function (i) { i.classList.toggle('active', i.getAttribute('data-dock') === key); });
    }
    var path = location.pathname;
    if (path.indexOf('projects.html') !== -1) { setActive('projects'); return; }
    if (path.indexOf('certificates.html') !== -1) { setActive('certificates'); return; }
    if (path.indexOf('admin.html') !== -1) return;
    setActive('home');
    if ('IntersectionObserver' in window) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id || 'home'); });
      }, { rootMargin: '-40% 0px -55% 0px' });
      ['home', 'about', 'skills', 'projects', 'github', 'certificates', 'education', 'contact'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) spy.observe(el);
      });
    }
  })();

  /* ── Light Lines background (Vengeance UI adaptation) ─────── */
  if (window.initLightLines) window.initLightLines($('#lightLines'), { speedMultiplier: 0.7, lightsOpacity: 0.55, linesOpacity: 0.06 });

  /* ── Particle background (lightweight canvas; pauses off-screen
        and when tab hidden; reduced-motion aware; fewer on mobile) ── */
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
        var tw = 0.5 + 0.5 * Math.sin(t * 0.001 + p.phase);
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
      var key = el.getAttribute('data-profile');
      var v = p[key];
      if (v) el.textContent = v;
      else if (key === 'academicYear' || key === 'graduationYear' || key === 'marks') el.textContent = '—';
    });
    $all('[data-profile-href]').forEach(function (el) { var v = p[el.getAttribute('data-profile-href')]; if (v) el.setAttribute('href', v); });
    $all('[data-profile-mail]').forEach(function (el) { el.setAttribute('href', 'mailto:' + p.email); });
    $all('[data-profile-phone]').forEach(function (el) { el.setAttribute('href', 'tel:' + String(p.phone || '').replace(/\s/g, '')); });
    var aboutEl = $('#aboutText'); if (aboutEl && p.about) aboutEl.textContent = p.about;
    var goalsEl = $('#factGoals'); if (goalsEl && p.goals) goalsEl.textContent = p.goals;
    var strEl = $('#factStrengths'); if (strEl && p.strengths && p.strengths.length) strEl.textContent = p.strengths.join(' · ');
    var intEl = $('#factInterests'); if (intEl && p.interests && p.interests.length) intEl.textContent = p.interests.join(' · ');
    if (p.course && p.college) {
      var region = String(p.location || '').split(',').slice(-2).join(',').trim();
      var eduEl = $('#factEducation'); if (eduEl) eduEl.textContent = "I'm studying " + p.course + ' at ' + p.college + ', ' + region + '.';
      var blurb = $('#eduBlurb'); if (blurb) blurb.textContent = "I'm studying " + p.course + ', building strong foundations in programming, web development, databases, networks and emerging technologies such as AI and IoT.';
      var footer = $('#footerBlurb'); if (footer) footer.textContent = "I'm studying " + p.course + ' at ' + p.college + ', building secure, useful software with AI, IoT and modern web technology.';
    }
    var img = $('#profilePhoto');
    if (img && p.photoUrl) {
      img.src = apiUrl(p.photoUrl);
      img.hidden = false;
      var ph = $('#photoPlaceholder'); if (ph) ph.hidden = true;
      img.onerror = function () { img.hidden = true; if (ph) ph.hidden = false; };
    }
    if (typeof window.renderContactChannels === 'function') window.renderContactChannels();
  }

  /* ── Skills (grouped chips; wrap, never clip) ──────────────── */
  function renderSkills() {
    var grid = $('#skillsGrid');
    if (!grid) return;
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

  /* ── Skills marquee (built from live skills; static fallback in HTML) ── */
  function buildMarquee() {
    var track = $('#marqueeTrack');
    if (!track || !state.skills.length) return;
    var seen = {}, names = [];
    state.skills.forEach(function (s) { if (!seen[s.name]) { seen[s.name] = 1; names.push(s.name); } });
    if (!names.length) return;
    var inner = names.map(function (n) { return '<span class="marquee-item">' + esc(n) + '</span><span class="marquee-sep" aria-hidden="true"></span>'; }).join('');
    track.innerHTML = '<div class="marquee-inner">' + inner + '</div><div class="marquee-inner" aria-hidden="true">' + inner + '</div>';
  }

  /* ── Hero name letter-by-letter entrance ───────────────────── */
  function splitHeroName() {
    var el = document.querySelector('.hero h1 .gradient-text');
    if (!el) return;
    var txt = String(state.profile.name || '').trim() || el.textContent.trim();
    if (el.dataset.splitText === txt && el.querySelector('.char')) return;
    el.dataset.splitText = txt;
    el.textContent = '';
    var idx = 0;
    txt.split(' ').forEach(function (word, wi, words) {
      var w = document.createElement('span');
      w.className = 'word';
      word.split('').forEach(function (ch) {
        var s = document.createElement('span');
        s.className = 'char';
        s.textContent = ch;
        s.style.animationDelay = (0.18 + idx * 0.045) + 's';
        idx++;
        w.appendChild(s);
      });
      el.appendChild(w);
      idx++; // account for the space
      if (wi < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  }
  splitHeroName();

  /* ── Hero typewriter (roles cycle; static for reduced motion) ── */
  (function initTypedRole() {
    var el = $('#typedRole');
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var phrases = [];
    function collect() {
      var p = state.profile;
      phrases = [];
      [p.title, p.course ? p.course + ' Student' : '', 'Technology Enthusiast'].forEach(function (x) {
        x = String(x || '').trim();
        if (x && phrases.indexOf(x) === -1) phrases.push(x);
      });
      if (!phrases.length) phrases = ['Aspiring Software Developer'];
    }
    collect();
    var pi = 0, ci = 0, deleting = false;
    function tick() {
      var word = phrases[pi % phrases.length];
      if (!deleting) {
        ci++;
        el.textContent = word.slice(0, ci);
        if (ci >= word.length) { deleting = true; setTimeout(tick, 1700); return; }
        setTimeout(tick, 68);
      } else {
        ci--;
        el.textContent = word.slice(0, Math.max(0, ci));
        if (ci <= 0) { deleting = false; pi++; setTimeout(tick, 320); }
        else setTimeout(tick, 34);
      }
    }
    window.__typedRoleRefresh = function () { collect(); pi = 0; ci = 0; deleting = false; el.textContent = ''; setTimeout(tick, 400); };
    setTimeout(tick, 650);
  })();

  /* ── Resume ────────────────────────────────────────────────── */
  async function loadResume() {
    var card = $('#resumeCard');
    $all('[data-resume-link]').forEach(function (a) { a.href = apiUrl('/api/resume/download'); });
    if (!card) return;
    try {
      var meta = await apiGet('/api/resume');
      if (meta.exists) {
        var label = $('[data-resume-label]'); if (label) label.textContent = 'Download Resume';
        var navLi = $('.nav-resume-li'); if (navLi) navLi.hidden = false;
        card.innerHTML = '<span class="resume-icon">' + P.ICONS.file + '</span><h3>' + esc(state.profile.name) + ' — Resume (PDF)</h3>' +
          '<p class="muted">' + esc(meta.filename || 'Resume') + ' · updated ' + esc(fmtDate(meta.updatedAt)) + (meta.size ? ' · ' + Math.round(meta.size / 1024) + ' KB' : '') + '</p>' +
          '<iframe class="resume-frame" title="Resume preview" src="' + esc(apiUrl('/api/resume/download')) + '#toolbar=0"></iframe>' +
          '<a class="btn btn-primary" href="' + esc(apiUrl('/api/resume/download')) + '" download>Download Resume</a>';
      } else {
        card.innerHTML = '<span class="resume-icon">' + P.ICONS.file + '</span><h3>' + esc(state.profile.name) + ' — Resume (PDF)</h3>' +
          '<p class="muted">No resume has been uploaded yet. Please check back soon — or reach me directly at <a href="mailto:' + esc(state.profile.email) + '">' + esc(state.profile.email) + '</a>.</p>' +
          '<a class="btn btn-primary" href="#contact">Contact Me Instead</a>';
      }
    } catch (e) {
      card.innerHTML = '<p class="muted">Resume information could not be loaded right now.</p>';
    }
  }

  /* ── Chatbot (rule-based, live data only) ──────────────────── */
  var chatFab = $('#chatFab'), chatPanel = $('#chatPanel'), chatMessages = $('#chatMessages');
  if (chatFab && chatPanel && chatMessages) {
    var chatBusy = false, chatOpened = false;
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
    chatFab.addEventListener('click', function () {
      var open = chatPanel.hidden;
      chatPanel.hidden = !open;
      chatFab.setAttribute('aria-expanded', String(open));
      if (open && !chatOpened) {
        chatOpened = true;
        addBubble('bot', "Hi! I'm Vivek Assistant. Ask me about " + state.profile.name.split(' ')[0] + "'s skills, projects, education or how to contact him.");
        apiGet('/api/certificates?limit=1').then(function (d) { state.certCount = d.total; }).catch(function () {});
        var quick = ['Who is Vivekanandhan?', 'What are his skills?', 'His projects?', 'How to contact him?', 'Certificates?'];
        var q = $('#chatQuick');
        if (q) q.innerHTML = quick.map(function (x) { return '<button type="button" data-q="' + esc(x) + '">' + esc(x) + '</button>'; }).join('');
      }
      if (open) { var inp = $('#chatInput'); if (inp) inp.focus(); }
    });
    var quickWrap = $('#chatQuick');
    if (quickWrap) quickWrap.addEventListener('click', function (e) {
      var b = e.target.closest('[data-q]');
      if (b) chatSend(b.getAttribute('data-q'));
    });
    var chatForm = $('#chatForm');
    if (chatForm) chatForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = $('#chatInput').value;
      $('#chatInput').value = '';
      chatSend(v);
    });
  }

  var toTop = $('#toTop');
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ── Boot: load dynamic data ───────────────────────────────── */
  loadResume();
  Promise.allSettled([
    apiGet('/api/profile'), apiGet('/api/skills'), apiGet('/api/projects'), apiGet('/api/certificates?limit=1'),
  ]).then(function (results) {
    if (results[0].status === 'fulfilled' && results[0].value && results[0].value.name) {
      state.profile = Object.assign({}, state.profile, results[0].value);
    }
    if (results[1].status === 'fulfilled' && Array.isArray(results[1].value)) state.skills = results[1].value;
    if (results[2].status === 'fulfilled' && Array.isArray(results[2].value)) state.projects = results[2].value;
    if (results[3].status === 'fulfilled' && results[3].value) state.certCount = results[3].value.total;
    renderProfile();
    splitHeroName();
    if (typeof window.__typedRoleRefresh === 'function') window.__typedRoleRefresh();
    renderSkills();
    buildMarquee();
    if (typeof window.renderProjects === 'function') window.renderProjects();
    animateStat($('#statProjects'), state.projects.length);
    animateStat($('#statSkills'), state.skills.length);
    animateStat($('#statCerts'), state.certCount || 0);
  });
})();
