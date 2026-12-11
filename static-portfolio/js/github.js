/* GitHub repositories — live from the public GitHub API (no token needed). */
(function () {
  'use strict';
  var P = window.PortfolioAPI;
  if (!P) return;
  var esc = P.esc, fmtDate = P.fmtDate, $ = P.$;

  var grid = $('#githubGrid');
  if (!grid) return;

  var LANG_COLORS = {
    JavaScript: '#f1e05a', TypeScript: '#3178c6', HTML: '#e34c26', CSS: '#563d7c',
    Python: '#3572A5', Java: '#b07219', Shell: '#89e051', Dockerfile: '#384d54',
  };
  var STAR = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg>';
  var FORK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><path d="M18 9v2a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9"/><path d="M12 13v3"/></svg>';

  function username() {
    var m = String(P.state.profile.githubUrl || '').match(/github\.com\/([^/?#]+)/i);
    return m ? m[1] : 'vivekanandhan20070101-sys';
  }

  async function load() {
    try {
      var res = await fetch('https://api.github.com/users/' + encodeURIComponent(username()) + '/repos?sort=updated&per_page=12&type=owner', {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!res.ok) throw new Error('GitHub API returned ' + res.status);
      var repos = await res.json();
      if (!Array.isArray(repos) || !repos.length) {
        grid.innerHTML = '<p class="loading-text">No public repositories found.</p>';
        return;
      }
      grid.innerHTML = repos.map(function (r) {
        var langColor = LANG_COLORS[r.language] || '#02A0A0';
        var topics = (r.topics || []).slice(0, 3).map(function (t) { return '<li class="tech-chip">' + esc(t) + '</li>'; }).join('');
        return '<article class="card card-hover project-card"><div class="project-body" style="padding-top:1.5rem">' +
          '<p class="project-cat">' + (r.private ? 'Private' : 'Public') + ' repository</p>' +
          '<h3><a href="' + esc(r.html_url) + '" target="_blank" rel="noreferrer" style="color:inherit">' + esc(r.name) + '</a></h3>' +
          '<p class="project-desc">' + esc(r.description || 'No description provided.') + '</p>' +
          (topics ? '<ul class="tech-list" aria-label="Topics">' + topics + '</ul>' : '') +
          '<div class="repo-meta">' +
          (r.language ? '<span><span class="lang-dot" style="background:' + langColor + '" aria-hidden="true"></span>' + esc(r.language) + '</span>' : '') +
          '<span title="Stars">' + STAR + esc(r.stargazers_count || 0) + '</span>' +
          '<span title="Forks">' + FORK + esc(r.forks_count || 0) + '</span>' +
          '<span>Updated ' + esc(fmtDate(r.updated_at)) + '</span>' +
          '</div>' +
          '<div class="project-actions"><a class="btn btn-primary btn-sm" href="' + esc(r.html_url) + '" target="_blank" rel="noreferrer">View Repository</a>' +
          (r.homepage ? '<a class="icon-btn" href="' + esc(r.homepage) + '" target="_blank" rel="noreferrer" aria-label="' + esc(r.name) + ' homepage">' + P.ICONS.external + '</a>' : '') +
          '</div></div></article>';
      }).join('');
    } catch (e) {
      grid.innerHTML = '<p class="loading-text">Could not load GitHub repositories right now. <a href="' + esc(P.state.profile.githubUrl) + '" target="_blank" rel="noreferrer">View them on GitHub</a>.</p>';
    }
  }
  load();
})();
