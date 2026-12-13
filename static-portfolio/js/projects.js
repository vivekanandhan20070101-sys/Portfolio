/* Projects: dynamic rendering + details dialog (home preview & projects.html). */
(function () {
  'use strict';
  var P = window.PortfolioAPI;
  if (!P) return;
  var esc = P.esc, apiUrl = P.apiUrl, $ = P.$, ICONS = P.ICONS, state = P.state;

  var STATUS_CLASS = { Completed: 'teal', Prototype: 'teal', 'In Development': 'gold', Ongoing: 'gold' };
  function statusBadge(status) {
    return '<span class="badge ' + (STATUS_CLASS[status] || 'gold') + '"><span class="badge-dot" aria-hidden="true"></span>' + esc(status || 'In Development') + '</span>';
  }

  function renderProjects() {
    var grid = $('#projectsGrid');
    if (!grid) return;
    if (!state.projects.length) {
      grid.innerHTML = '<p class="loading-text">Projects will appear here once published from the admin dashboard.</p>';
      return;
    }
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
      return '<article class="card card-hover project-card" data-tilt>' +
        '<div class="project-media">' + media + '</div>' +
        '<div class="project-body"><p class="project-cat">' + esc(p.category) + '</p>' +
        '<h3><button type="button" data-project-open="' + esc(p._id) + '">' + esc(p.title) + '</button></h3>' +
        '<p class="project-desc">' + esc(p.description) + '</p>' +
        '<ul class="tech-list" aria-label="Technologies">' + techs + '</ul>' +
        '<div class="project-actions"><button class="btn btn-primary btn-sm" type="button" data-project-open="' + esc(p._id) + '">View Details</button>' + links + '</div>' +
        '</div></article>';
    }).join('');
  }

  function openProject(id) {
    var p = state.projectsById[id];
    var dialog = $('#projectDialog');
    if (!p || !dialog) return;
    $('#projectDialogTitle').textContent = p.title;
    $('#projectDialogSub').textContent = (p.category || '') + ' · ' + (p.status || '');
    var isIot = /landslide/i.test(p.title || '') || /educational prototype/i.test(p.longDescription || p.description || '');
    var html = '';
    if (p.imageUrl) html += '<img class="project-hero-img" src="' + esc(apiUrl(p.imageUrl)) + '" alt="' + esc(p.title) + ' preview" onerror="this.remove()" />';
    html += '<p>' + esc(p.description) + '</p>';
    if (isIot) html += '<p class="notice"><strong>Educational prototype notice:</strong> this hardware project demonstrates environmental monitoring and local warning concepts for learning purposes. It is <strong>not</strong> a certified landslide prediction system and should not be relied upon for safety decisions.</p>';
    (p.longDescription || '').split(/\n{2,}/).filter(Boolean).forEach(function (para) { html += '<p style="margin-top:1rem">' + esc(para) + '</p>'; });
    if ((p.features || []).length) html += '<h3>Key features</h3><ul class="feat">' + p.features.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>';
    if ((p.technologies || []).length) html += '<h3>Technology</h3><ul class="tech-list">' + p.technologies.map(function (t) { return '<li class="tech-chip">' + esc(t) + '</li>'; }).join('') + '</ul>';
    html += '<div class="project-actions" style="margin-top:1.4rem">';
    if (p.githubUrl) html += '<a class="btn btn-primary btn-sm" href="' + esc(p.githubUrl) + '" target="_blank" rel="noreferrer">View on GitHub</a>';
    if (p.liveUrl) html += '<a class="btn btn-gold-outline btn-sm" href="' + esc(p.liveUrl) + '" target="_blank" rel="noreferrer">Live Demo</a>';
    if (!p.githubUrl && !p.liveUrl) html += '<span class="project-note">' + ICONS.hammer + 'Repository/demo links will be published when public.</span>';
    html += '</div>';
    $('#projectDialogBody').innerHTML = html;
    if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
  }

  var dialog = $('#projectDialog');
  if (dialog) {
    var closeBtn = $('#projectClose');
    if (closeBtn) closeBtn.addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-project-open]');
    if (btn) openProject(btn.getAttribute('data-project-open'));
  });

  window.renderProjects = renderProjects;
  window.openProject = openProject;
})();
