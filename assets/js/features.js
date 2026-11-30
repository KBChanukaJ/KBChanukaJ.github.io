/* ==========================================================
   More features:
   - Live GitHub repositories
   - Project detail viewer (3D flip, ← / → to browse)
   - Side dot navigation
   - Text size setting
   - "Listen" to the summary (speech)
   - Install as an app + offline support
   - Matrix easter egg (Konami code or `matrix` in the terminal)
   ========================================================== */
(function () {
  'use strict';

  const root = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toast = (m) => window.portfolioToast && window.portfolioToast(m);
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || root.getAttribute('data-motion') === 'off';
  const extraPaletteItems = [];

  /* ======================================================
     1. Live GitHub repositories
     ====================================================== */
  (function github() {
    const grid = $('#gh-grid');
    const profile = $('#gh-profile');
    if (!grid) return;
    const USER = 'KBChanukaJ';
    const CACHE_KEY = 'gh-cache-v1';
    const LANG = { Java: '#b07219', JavaScript: '#f1e05a', TypeScript: '#3178c6', HTML: '#e34c26', CSS: '#563d7c', PHP: '#4F5D95', Python: '#3572A5', Blade: '#f7523f', Vue: '#41b883', Kotlin: '#A97BFF', 'C#': '#178600', Dart: '#00B4AB', SCSS: '#c6538c', Shell: '#89e051' };

    function ago(iso) {
      const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
      if (days < 1) return 'today';
      if (days < 30) return `${days} day${days > 1 ? 's' : ''} ago`;
      const months = Math.floor(days / 30);
      if (months < 12) return `${months} month${months > 1 ? 's' : ''} ago`;
      const years = Math.floor(months / 12);
      return `${years} year${years > 1 ? 's' : ''} ago`;
    }

    function render(user, repos) {
      if (user) {
        profile.innerHTML = `
          <img src="${esc(user.avatar_url)}" alt="" width="40" height="40" loading="lazy">
          <strong>@${esc(user.login)}</strong>
          <span class="gh-stat"><b>${user.public_repos}</b> repositories</span>
          <span class="gh-stat"><b>${user.followers}</b> followers</span>
          <a class="btn btn-primary btn-sm" href="${esc(user.html_url)}" target="_blank" rel="noopener">Follow</a>`;
        profile.hidden = false;
      }
      // Skip forks and the profile-README repo (named after the user)
      const list = repos.filter((r) => !r.fork && r.name.toLowerCase() !== USER.toLowerCase()).slice(0, 6);
      if (!list.length) { grid.innerHTML = '<p class="gh-error">No public repositories to show yet.</p>'; return; }
      grid.innerHTML = list.map((r) => `
        <article class="card card-hover gh-card">
          <h3><i class="bi bi-journal-code"></i><a href="${esc(r.html_url)}" target="_blank" rel="noopener">${esc(r.name)}</a></h3>
          <p>${esc(r.description || 'No description provided.')}</p>
          <div class="gh-meta">
            ${r.language ? `<span><span class="lang-dot" style="--dot:${LANG[r.language] || 'var(--accent)'}"></span>${esc(r.language)}</span>` : ''}
            <span><i class="bi bi-star"></i>${r.stargazers_count}</span>
            <span><i class="bi bi-diagram-2"></i>${r.forks_count}</span>
            <span><i class="bi bi-clock-history"></i>Updated ${ago(r.pushed_at || r.updated_at)}</span>
          </div>
        </article>`).join('');
    }

    function fail() {
      grid.innerHTML = `<p class="gh-error"><i class="bi bi-wifi-off"></i> Couldn't load repositories right now. <a href="https://github.com/${USER}?tab=repositories" target="_blank" rel="noopener">View them on GitHub</a>.</p>`;
    }

    async function load() {
      try {
        const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
        if (cached && Date.now() - cached.t < 30 * 60 * 1000) return render(cached.user, cached.repos);
      } catch (e) { /* ignore */ }
      try {
        const [uRes, rRes] = await Promise.all([
          fetch(`https://api.github.com/users/${USER}`),
          fetch(`https://api.github.com/users/${USER}/repos?sort=pushed&per_page=12`)
        ]);
        if (!rRes.ok) throw new Error('GitHub ' + rRes.status);
        const user = uRes.ok ? await uRes.json() : null;
        const repos = await rRes.json();
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), user, repos }));
        render(user, repos);
      } catch (e) {
        fail();
      }
    }

    // Load only when the section comes near the screen
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { io.disconnect(); load(); }
    }, { rootMargin: '400px 0px' });
    io.observe(grid);
  })();

  /* ======================================================
     2. Project detail viewer
     ====================================================== */
  (function projectViewer() {
    const cards = $$('.project-card');
    if (!cards.length) return;

    const DESCRIPTIONS = {
      'Monara Creation — Front End': 'Angular front end for a web-based inventory management system built at the University of Ruhuna (2023). Together with the Spring Boot + MySQL back end it tracks stock with real-time updates, improving accuracy and helping to avoid stockouts.',
      'Monara Creation — Back End': 'Spring Boot + MySQL back end for a web-based inventory management system (University of Ruhuna, 2023). It powers real-time stock updates and streamlined inventory checks for the Angular front end.',
      'Hostel Management System — Back End': 'Back end for a hostel complaint management system (University of Ruhuna, 2023). It tracks complaints, speeds up response and resolution times and sends automated notifications.',
      'Hostel Management System — Front End': 'Angular front end for a hostel complaint management system (University of Ruhuna, 2023), giving students and staff a clear view of complaints and their status.'
    };

    const data = cards.map((card) => {
      const title = $('h3', card).textContent;
      const tech = $$('.chip', card).map((c) => c.textContent);
      const type = $('.project-type', card).textContent;
      const link = $('a.btn', card);
      return {
        card, title, tech, type,
        img: $('.project-thumb', card).dataset.full,
        url: link ? link.href : '',
        desc: DESCRIPTIONS[title] || `A ${type.toLowerCase()} application built with ${tech.join(', ')}. Browse the source code on GitHub for the full details.`
      };
    });

    // Add a "Details" button next to "View code" on every card
    data.forEach((d, i) => {
      const body = $('.project-body', d.card);
      const link = $('a.btn', body);
      const row = document.createElement('div');
      row.className = 'btn-row';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-primary btn-sm';
      btn.innerHTML = '<i class="bi bi-eye"></i> Details';
      btn.setAttribute('aria-label', `Details for ${d.title}`);
      btn.addEventListener('click', () => open(i));
      row.appendChild(btn);
      if (link) row.appendChild(link);
      body.appendChild(row);
    });

    const overlay = document.createElement('div');
    overlay.className = 'pv-overlay';
    overlay.innerHTML = `
      <div class="pv" role="dialog" aria-modal="true" aria-labelledby="pv-title" style="position:relative">
        <button type="button" class="icon-btn pv-close" aria-label="Close details"><i class="bi bi-x-lg"></i></button>
        <div class="pv-media"><img id="pv-img" alt=""></div>
        <div class="pv-body">
          <span class="project-type" id="pv-type"></span>
          <h3 id="pv-title"></h3>
          <div class="chip-row" id="pv-tech"></div>
          <p id="pv-desc"></p>
          <div class="pv-actions">
            <a class="btn btn-primary btn-sm" id="pv-code" target="_blank" rel="noopener"><i class="bi bi-github"></i> View source</a>
            <button type="button" class="btn btn-ghost btn-sm" id="pv-share"><i class="bi bi-link-45deg"></i> Copy link</button>
          </div>
          <div class="pv-nav">
            <button type="button" class="btn btn-ghost btn-sm" id="pv-prev"><i class="bi bi-chevron-left"></i> Prev</button>
            <span class="pv-count" id="pv-count"></span>
            <button type="button" class="btn btn-ghost btn-sm" id="pv-next">Next <i class="bi bi-chevron-right"></i></button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    const pv = $('.pv', overlay);
    let index = 0, lastFocus = null;

    function fill(dir) {
      const d = data[index];
      $('#pv-img').src = d.img;
      $('#pv-img').alt = `${d.title} screenshot`;
      $('#pv-type').textContent = d.type;
      $('#pv-title').textContent = d.title;
      $('#pv-tech').innerHTML = d.tech.map((t) => `<span class="chip">${esc(t)}</span>`).join('');
      $('#pv-desc').textContent = d.desc;
      $('#pv-code').href = d.url;
      $('#pv-count').textContent = `${index + 1} / ${data.length}`;
      if (dir && !reduce()) {
        pv.classList.remove('swap-next', 'swap-prev');
        void pv.offsetWidth;
        pv.classList.add(dir > 0 ? 'swap-next' : 'swap-prev');
      }
    }
    function open(i) {
      index = i;
      lastFocus = document.activeElement;
      fill(0);
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
      history.replaceState(null, '', '#project-' + (index + 1));
      setTimeout(() => $('.pv-close', overlay).focus(), 50);
    }
    function close() {
      overlay.classList.remove('open');
      document.body.style.overflow = '';
      history.replaceState(null, '', location.pathname + location.search);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    function step(dir) {
      index = (index + dir + data.length) % data.length;
      fill(dir);
      history.replaceState(null, '', '#project-' + (index + 1));
    }

    $('.pv-close', overlay).addEventListener('click', close);
    $('#pv-prev').addEventListener('click', () => step(-1));
    $('#pv-next').addEventListener('click', () => step(1));
    $('#pv-share').addEventListener('click', () => {
      const url = location.href.split('#')[0] + '#project-' + (index + 1);
      navigator.clipboard.writeText(url).then(() => toast('Project link copied'), () => toast(url));
    });
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    document.addEventListener('keydown', (e) => {
      if (!overlay.classList.contains('open')) return;
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    });
    // Swipe on touch screens
    let sx = null;
    pv.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    pv.addEventListener('touchend', (e) => {
      if (sx == null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1);
      sx = null;
    });

    // Deep link: index.html#project-3 opens that project
    const m = location.hash.match(/^#project-(\d+)$/);
    if (m && data[Number(m[1]) - 1]) setTimeout(() => open(Number(m[1]) - 1), 300);

    data.forEach((d, i) => extraPaletteItems.push({ group: 'Project details', icon: 'eye', label: `Details: ${d.title}`, run: () => open(i) }));
    window.openProject = open;
  })();

  /* ======================================================
     3. Side dot navigation
     ====================================================== */
  (function dotNav() {
    const sections = [
      ['hero', 'Home'], ['about', 'About'], ['skills', 'Skills'], ['journey', 'Experience'], ['certs', 'Certifications'],
      ['projects', 'Projects'], ['github', 'GitHub'], ['services', 'Services'], ['recommendations', 'Recommendations'], ['contact', 'Contact']
    ].filter(([id]) => document.getElementById(id));
    const nav = document.createElement('nav');
    nav.className = 'dot-nav';
    nav.setAttribute('aria-label', 'Section navigation');
    nav.innerHTML = sections.map(([id, label]) => `<a href="#${id}" aria-label="${label}"><span>${label}</span></a>`).join('');
    document.body.appendChild(nav);
    const links = $$('a', nav);
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(([id]) => io.observe(document.getElementById(id)));
  })();

  /* ======================================================
     4. Text size setting
     ====================================================== */
  (function textSize() {
    const btns = $$('#seg-text button');
    function set(v) {
      if (v === 'md') root.removeAttribute('data-text'); else root.setAttribute('data-text', v);
      localStorage.setItem('textsize', v);
      sync();
    }
    function sync() {
      const cur = root.getAttribute('data-text') || 'md';
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === cur)));
    }
    btns.forEach((b) => b.addEventListener('click', () => set(b.dataset.v)));
    sync();
    window.portfolioTextSize = set;
    extraPaletteItems.push(
      { group: 'Text size', icon: 'fonts', label: 'Text size: Smaller', run: () => set('sm') },
      { group: 'Text size', icon: 'fonts', label: 'Text size: Normal', run: () => set('md') },
      { group: 'Text size', icon: 'fonts', label: 'Text size: Larger', run: () => set('lg') }
    );
  })();

  /* ======================================================
     5. Listen to the summary
     ====================================================== */
  (function listen() {
    const btn = $('#listen-btn');
    if (!btn || !('speechSynthesis' in window)) return;
    btn.hidden = false;
    const label = $('span', btn);
    const icon = $('i', btn);
    function stopUI() { btn.classList.remove('speaking'); label.textContent = 'Listen'; icon.className = 'bi bi-volume-up'; }
    btn.addEventListener('click', () => {
      if (speechSynthesis.speaking) { speechSynthesis.cancel(); stopUI(); return; }
      const paras = $$('.about-text > p').map((p) => p.textContent.trim()).join(' ');
      const text = `Hi, I'm Chanuka Jayashan. ${paras}`;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 1;
      const voice = speechSynthesis.getVoices().find((v) => /en[-_](GB|US)/i.test(v.lang));
      if (voice) u.voice = voice;
      u.onend = stopUI;
      u.onerror = stopUI;
      speechSynthesis.speak(u);
      btn.classList.add('speaking');
      label.textContent = 'Stop';
      icon.className = 'bi bi-stop-circle';
    });
    window.addEventListener('beforeunload', () => speechSynthesis.cancel());
  })();

  /* ======================================================
     6. Install as an app + offline support
     ====================================================== */
  (function installable() {
    const btn = $('#install-btn');
    let deferred = null;
    const canSW = 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost');
    if (canSW) {
      window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
    }
    async function install() {
      if (!deferred) {
        toast('Use your browser menu → "Install app" or "Add to Home screen".');
        return;
      }
      deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice.outcome === 'accepted') toast('Installed! Find it on your home screen.');
      deferred = null;
      btn.hidden = true;
    }
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferred = e;
      if (btn) btn.hidden = false;
    });
    window.addEventListener('appinstalled', () => { if (btn) btn.hidden = true; });
    if (btn) btn.addEventListener('click', install);
    extraPaletteItems.push({ group: 'Actions', icon: 'download', label: 'Install this site as an app', run: install });
    window.addEventListener('offline', () => toast("You're offline — showing the saved version."));
    window.addEventListener('online', () => toast('Back online.'));
  })();

  /* ======================================================
     7. Matrix easter egg
     ====================================================== */
  (function matrix() {
    let running = false;
    function start() {
      if (running) return;
      running = true;
      const canvas = document.createElement('canvas');
      canvas.className = 'matrix-canvas';
      const hint = document.createElement('div');
      hint.className = 'matrix-hint';
      hint.textContent = 'Wake up, visitor… (click or press Esc to exit)';
      document.body.append(canvas, hint);
      const ctx = canvas.getContext('2d');
      const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ01JAVASPRINGANGULAR{}<>/=;'.split('');
      let cols, drops, size = 16, raf = 0;
      function resize() {
        canvas.width = innerWidth; canvas.height = innerHeight;
        cols = Math.floor(innerWidth / size);
        drops = Array.from({ length: cols }, () => Math.random() * -50);
      }
      resize();
      let last = 0;
      function draw(t) {
        raf = requestAnimationFrame(draw);
        if (t - last < 45) return;
        last = t;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.font = `${size}px monospace`;
        drops.forEach((y, i) => {
          const ch = chars[Math.floor(Math.random() * chars.length)];
          ctx.fillStyle = Math.random() > 0.96 ? '#d1ffd6' : '#3fb950';
          ctx.fillText(ch, i * size, y * size);
          drops[i] = y * size > canvas.height && Math.random() > 0.975 ? 0 : y + 1;
        });
      }
      raf = requestAnimationFrame(draw);
      function stop() {
        cancelAnimationFrame(raf);
        canvas.remove(); hint.remove();
        window.removeEventListener('resize', resize);
        document.removeEventListener('keydown', onKey, true);
        running = false;
      }
      function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); stop(); } }
      canvas.addEventListener('click', stop);
      window.addEventListener('resize', resize);
      document.addEventListener('keydown', onKey, true);
      setTimeout(() => running && stop(), 15000);
    }
    window.portfolioMatrix = start;

    // Konami code: ↑ ↑ ↓ ↓ ← → ← → B A
    const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let pos = 0;
    document.addEventListener('keydown', (e) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      pos = key === code[pos] ? pos + 1 : key === code[0] ? 1 : 0;
      if (pos === code.length) { pos = 0; start(); }
    });
  })();

  window.portfolioPaletteItems = () => extraPaletteItems;
})();
