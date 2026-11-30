/* ==========================================================
   Extra features: settings (accent / theme / motion),
   command palette (Ctrl+K), keyboard shortcuts (?),
   animated counters, Colombo local time, share button.
   ========================================================== */
(function () {
  'use strict';

  const root = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const toast = (m) => (window.portfolioToast ? window.portfolioToast(m) : null);
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || root.getAttribute('data-motion') === 'off';
  const isTyping = (el) => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
  const EMAIL = 'buddhichanuka@gmail.com';

  /* ---------- Settings: accent, theme, motion ---------- */
  const ACCENTS = [
    { id: 'teal', name: 'Teal', color: '#0f9d8a' },
    { id: 'blue', name: 'Blue', color: '#2563eb' },
    { id: 'violet', name: 'Violet', color: '#7c3aed' },
    { id: 'rose', name: 'Rose', color: '#e11d48' },
    { id: 'amber', name: 'Amber', color: '#d97706' }
  ];

  function setAccent(id) {
    const a = ACCENTS.find((x) => x.id === id) || ACCENTS[0];
    if (a.id === 'teal') root.removeAttribute('data-accent'); else root.setAttribute('data-accent', a.id);
    localStorage.setItem('accent', a.id);
    syncSettings();
    return a;
  }
  function setMotion(on) {
    if (on) root.removeAttribute('data-motion'); else root.setAttribute('data-motion', 'off');
    localStorage.setItem('motion', on ? 'on' : 'off');
    syncSettings();
  }
  function setTheme(mode) {
    if (root.getAttribute('data-theme') !== mode) $('#theme-toggle').click();
  }
  const motionIsOn = () => root.getAttribute('data-motion') !== 'off';
  window.portfolioSettings = { accents: ACCENTS, setAccent, setMotion, setTheme, motionIsOn };

  const settingsBtn = $('#settings-btn');
  const pop = $('#settings-pop');
  const swatches = $('#swatches');
  ACCENTS.forEach((a) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch';
    b.style.background = a.color;
    b.dataset.accent = a.id;
    b.title = a.name;
    b.setAttribute('aria-label', `${a.name} accent`);
    b.addEventListener('click', () => setAccent(a.id));
    swatches.appendChild(b);
  });
  $$('#seg-theme button').forEach((b) => b.addEventListener('click', () => setTheme(b.dataset.v)));
  $$('#seg-motion button').forEach((b) => b.addEventListener('click', () => setMotion(b.dataset.v === 'on')));

  function syncSettings() {
    const acc = root.getAttribute('data-accent') || 'teal';
    $$('.swatch', swatches).forEach((s) => s.setAttribute('aria-pressed', String(s.dataset.accent === acc)));
    const theme = root.getAttribute('data-theme');
    $$('#seg-theme button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === theme)));
    $$('#seg-motion button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.v === 'on') === motionIsOn())));
  }
  new MutationObserver(syncSettings).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  syncSettings();

  function setPop(open) {
    pop.classList.toggle('open', open);
    settingsBtn.setAttribute('aria-expanded', String(open));
  }
  settingsBtn.addEventListener('click', (e) => { e.stopPropagation(); setPop(!pop.classList.contains('open')); });
  document.addEventListener('click', (e) => { if (!e.target.closest('.settings-wrap')) setPop(false); });

  /* ---------- Generic modal helpers ---------- */
  function makeModal(id, inner) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = id;
    overlay.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${inner}</div>`;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(overlay); });
    overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeModal(overlay); } });
    return overlay;
  }
  let lastFocus = null;
  function openModal(o, focusEl) {
    lastFocus = document.activeElement;
    o.classList.add('open');
    const target = focusEl || o.querySelector('button, input');
    target.focus();
    setTimeout(() => target.focus(), 60);
  }
  function closeModal(o) {
    o.classList.remove('open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------- Keyboard shortcuts dialog ---------- */
  const SHORTCUTS = [
    ['Ctrl + K  or  /', 'Open the command palette'],
    ['Ctrl + `  or  Ctrl + Alt + T', 'Open the Linux terminal'],
    ['T', 'Toggle light / dark theme'],
    ['?', 'Show this list'],
    ['Esc', 'Close any window']
  ];
  const shortcutsModal = makeModal('shortcuts-modal', `
    <div class="shortcuts">
      <h3>Keyboard shortcuts <button type="button" class="icon-btn" data-close aria-label="Close"><i class="bi bi-x-lg"></i></button></h3>
      ${SHORTCUTS.map(([k, d]) => `<div class="shortcut-row"><span>${d}</span><span class="kbd">${k}</span></div>`).join('')}
    </div>`);
  shortcutsModal.querySelector('.modal').setAttribute('aria-label', 'Keyboard shortcuts');
  shortcutsModal.querySelector('[data-close]').addEventListener('click', () => closeModal(shortcutsModal));

  /* ---------- Share ---------- */
  async function share() {
    const data = { title: document.title, text: 'Check out Chanuka Jayashan — Full-Stack Software Engineer', url: location.href.split('#')[0] };
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(data.url);
      toast('Link copied to clipboard');
    } catch (e) { /* user cancelled */ }
  }
  $$('[data-share]').forEach((b) => b.addEventListener('click', share));

  /* ---------- Command palette ---------- */
  const goTo = (id) => document.getElementById(id).scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth' });
  const openChat = () => { if ($('#chat-window').hidden) $('#chat-toggle').click(); };
  const openUrl = (u) => window.open(u, '_blank', 'noopener');

  function buildItems() {
    const items = [
      { group: 'Go to', icon: 'house', label: 'Home', run: () => goTo('hero') },
      { group: 'Go to', icon: 'person', label: 'About', run: () => goTo('about') },
      { group: 'Go to', icon: 'cpu', label: 'Skills & tech globe', run: () => goTo('skills') },
      { group: 'Go to', icon: 'briefcase', label: 'Experience & education', run: () => goTo('journey') },
      { group: 'Go to', icon: 'award', label: 'Certifications & activities', run: () => goTo('certs') },
      { group: 'Go to', icon: 'grid-1x2', label: 'Projects', run: () => goTo('projects') },
      { group: 'Go to', icon: 'github', label: 'Live from GitHub', run: () => goTo('github') },
      { group: 'Go to', icon: 'tools', label: 'Services', run: () => goTo('services') },
      { group: 'Go to', icon: 'chat-quote', label: 'Recommendations', run: () => goTo('recommendations') },
      { group: 'Go to', icon: 'envelope', label: 'Contact', run: () => goTo('contact') },

      { group: 'Actions', icon: 'terminal', label: 'Open Linux terminal', meta: 'Ctrl `', run: () => window.openTerminal && window.openTerminal() },
      { group: 'Actions', icon: 'chat-dots', label: 'Ask the chat assistant', run: openChat },
      { group: 'Actions', icon: 'circle-half', label: 'Toggle light / dark theme', meta: 'T', run: () => $('#theme-toggle').click() },
      { group: 'Actions', icon: 'magic', label: motionIsOn() ? 'Turn 3D & animations off' : 'Turn 3D & animations on', run: () => { setMotion(!motionIsOn()); toast(motionIsOn() ? '3D & animations on' : '3D & animations off'); } },
      { group: 'Actions', icon: 'clipboard', label: 'Copy email address', run: () => navigator.clipboard.writeText(EMAIL).then(() => toast('Copied: ' + EMAIL)) },
      { group: 'Actions', icon: 'send', label: 'Send me an email', run: () => { location.href = 'mailto:' + EMAIL; } },
      { group: 'Actions', icon: 'github', label: 'Open GitHub', run: () => openUrl('https://github.com/KBChanukaJ') },
      { group: 'Actions', icon: 'linkedin', label: 'Open LinkedIn', run: () => openUrl('https://www.linkedin.com/in/buddhi-chanuka-jayashan-b0aa57194/') },
      { group: 'Actions', icon: 'share', label: 'Share this page', run: share },
      { group: 'Actions', icon: 'keyboard', label: 'Keyboard shortcuts', meta: '?', run: () => setTimeout(() => openModal(shortcutsModal), 50) }
    ];
    ACCENTS.forEach((a) => items.push({ group: 'Accent colour', icon: 'palette', label: `Accent: ${a.name}`, run: () => { setAccent(a.id); toast(`Accent set to ${a.name}`); } }));
    $$('.project-card').forEach((card) => {
      const title = card.querySelector('h3').textContent;
      const tech = $$('.chip', card).map((c) => c.textContent).join(', ');
      items.push({
        group: 'Projects', icon: 'folder2-open', label: title, meta: tech,
        run: () => {
          $('.filter-btn[data-filter="all"]').click();
          const s = $('#project-search');
          s.value = title; s.dispatchEvent(new Event('input'));
          goTo('projects');
        }
      });
    });
    if (window.portfolioPaletteItems) items.push(...window.portfolioPaletteItems());
    return items;
  }

  const palette = makeModal('palette-modal', `
    <div class="palette-input"><i class="bi bi-search"></i><input type="text" id="palette-input" placeholder="Search sections, projects and actions…" autocomplete="off" aria-label="Search commands" role="combobox" aria-expanded="true" aria-controls="palette-list"></div>
    <div class="palette-list" id="palette-list" role="listbox"></div>
    <div class="palette-foot"><span><span class="kbd">↑↓</span> move</span><span><span class="kbd">Enter</span> select</span><span><span class="kbd">Esc</span> close</span></div>`);
  palette.querySelector('.modal').setAttribute('aria-label', 'Command palette');
  const pInput = $('#palette-input');
  const pList = $('#palette-list');
  let items = [], shown = [], active = 0;

  function score(text, q) {
    text = text.toLowerCase();
    if (!q) return 1;
    if (text.includes(q)) return 100 - text.indexOf(q);
    let i = 0;
    for (const ch of text) if (ch === q[i]) i++;
    return i === q.length ? 10 : 0;
  }

  function renderPalette() {
    const q = pInput.value.trim().toLowerCase();
    shown = items.map((it) => ({ it, s: Math.max(score(it.label, q), score(it.group + ' ' + (it.meta || ''), q) / 2) }))
      .filter((x) => x.s > 0);
    if (q) shown.sort((a, b) => b.s - a.s);
    shown = shown.map((x) => x.it);
    active = Math.min(active, Math.max(0, shown.length - 1));
    if (!shown.length) { pList.innerHTML = `<div class="palette-empty">No results for “${q.replace(/[<>&]/g, '')}”</div>`; return; }
    let html = '', lastGroup = '';
    shown.forEach((it, i) => {
      if (!q && it.group !== lastGroup) { html += `<div class="palette-group">${it.group}</div>`; lastGroup = it.group; }
      html += `<button type="button" class="palette-item${i === active ? ' active' : ''}" role="option" aria-selected="${i === active}" data-i="${i}"><i class="bi bi-${it.icon}"></i><span>${it.label}</span>${it.meta ? `<span class="meta">${it.meta}</span>` : ''}</button>`;
    });
    pList.innerHTML = html;
    const act = pList.querySelector('.palette-item.active');
    if (act) act.scrollIntoView({ block: 'nearest' });
  }

  function runItem(i) {
    const it = shown[i];
    if (!it) return;
    closeModal(palette);
    it.run();
  }

  function openPalette() {
    items = buildItems();
    pInput.value = '';
    active = 0;
    renderPalette();
    openModal(palette, pInput);
  }
  window.openPalette = openPalette;

  pInput.addEventListener('input', () => { active = 0; renderPalette(); });
  pInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % Math.max(1, shown.length); renderPalette(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + shown.length) % Math.max(1, shown.length); renderPalette(); }
    else if (e.key === 'Enter') { e.preventDefault(); runItem(active); }
  });
  pList.addEventListener('click', (e) => { const b = e.target.closest('.palette-item'); if (b) runItem(Number(b.dataset.i)); });
  pList.addEventListener('mousemove', (e) => {
    const b = e.target.closest('.palette-item');
    if (b && Number(b.dataset.i) !== active) { active = Number(b.dataset.i); $$('.palette-item', pList).forEach((x, i) => x.classList.toggle('active', i === active)); }
  });
  $$('[data-open-palette]').forEach((b) => b.addEventListener('click', openPalette));

  /* ---------- Global shortcuts ---------- */
  document.addEventListener('keydown', (e) => {
    const anyOpen = document.querySelector('.modal-overlay.open, .term-overlay.open');
    const openModalEl = document.querySelector('.modal-overlay.open');
    if (e.key === 'Escape' && openModalEl) { closeModal(openModalEl); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      palette.classList.contains('open') ? closeModal(palette) : (anyOpen ? null : openPalette());
      return;
    }
    if (anyOpen || isTyping(document.activeElement) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '/') { e.preventDefault(); openPalette(); }
    else if (e.key === '?') { e.preventDefault(); openModal(shortcutsModal); }
    else if (e.key === 't' || e.key === 'T') { $('#theme-toggle').click(); }
    else if (e.key === 'Escape') setPop(false);
  });

  /* ---------- Animated counters ---------- */
  const counters = $$('[data-count]');
  const runCounter = (el) => {
    const end = Number(el.dataset.count), suffix = el.dataset.suffix || '';
    if (reduce()) { el.textContent = end + suffix; return; }
    const t0 = performance.now(), dur = 1300;
    (function step(t) {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  };
  const co = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { runCounter(en.target); co.unobserve(en.target); }
  }), { threshold: 0.6 });
  counters.forEach((c) => co.observe(c));

  /* ---------- Colombo local time ---------- */
  const timeEl = $('#local-time');
  const availEl = $('#avail');
  function tick() {
    if (!timeEl) return;
    const now = new Date();
    timeEl.textContent = now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Colombo', hour: '2-digit', minute: '2-digit' });
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Colombo', hour: 'numeric', hourCycle: 'h23', weekday: 'short' }).formatToParts(now);
    const hour = Number(parts.find((p) => p.type === 'hour').value);
    const day = parts.find((p) => p.type === 'weekday').value;
    const working = !['Sat', 'Sun'].includes(day) && hour >= 9 && hour < 18;
    const evening = hour >= 18 && hour < 22;
    availEl.textContent = working ? 'Working hours' : evening ? 'Evening — replies soon' : 'Off hours — replies tomorrow';
    availEl.style.setProperty('--dot', working ? '#22c55e' : evening ? '#f59e0b' : '#94a3b8');
  }
  tick();
  setInterval(tick, 30000);
})();
