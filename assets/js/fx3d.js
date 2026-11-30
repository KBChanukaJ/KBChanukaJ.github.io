/* ==========================================================
   3D effects: hero particle network, hero tilt stage,
   card tilt + glare, and the interactive skills globe.
   No dependencies. Respects reduced motion and the
   "3D & animations: Off" setting (data-motion="off").
   ========================================================== */
(function () {
  'use strict';

  const root = document.documentElement;
  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const motionOn = () => !reduceMQ.matches && root.getAttribute('data-motion') !== 'off';
  const accent = () => getComputedStyle(root).getPropertyValue('--accent').trim() || '#0f9d8a';
  const accent2 = () => getComputedStyle(root).getPropertyValue('--accent-2').trim() || '#4f6bff';

  // Run a callback whenever theme / accent / motion settings change
  const listeners = [];
  new MutationObserver(() => listeners.forEach((fn) => fn())).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-accent', 'data-motion'] });

  function hexToRgb(c) {
    const m = c.match(/^#([0-9a-f]{6})$/i);
    if (!m) return [15, 157, 138];
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  /* ======================================================
     1. Hero 3D particle network
     ====================================================== */
  (function heroParticles() {
    const hero = document.getElementById('hero');
    if (!hero) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'hero-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    hero.prepend(canvas);
    const ctx = canvas.getContext('2d');

    let w = 0, h = 0, dpr = 1, R = 300;
    let points = [];
    let rotY = 0, rotX = 0.25, targetX = 0.25, targetYOffset = 0, yOffset = 0;
    let visible = true, raf = 0;
    let c1 = hexToRgb(accent()), c2 = hexToRgb(accent2());

    function setup() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth; h = hero.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = Math.max(w, h) * 0.55;
      const count = w < 700 ? 55 : 100;
      points = Array.from({ length: count }, () => {
        // random point inside a sphere
        const u = Math.random(), v = Math.random();
        const theta = 2 * Math.PI * u, phi = Math.acos(2 * v - 1);
        const r = R * Math.cbrt(Math.random() * 0.85 + 0.15);
        return { x: r * Math.sin(phi) * Math.cos(theta), y: r * Math.sin(phi) * Math.sin(theta), z: r * Math.cos(phi), mix: Math.random() };
      });
    }

    function frame() {
      raf = 0;
      if (!visible || !motionOn()) return;
      rotY += 0.0012;
      rotX += (targetX - rotX) * 0.04;
      yOffset += (targetYOffset - yOffset) * 0.04;
      draw();
      raf = requestAnimationFrame(frame);
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const cy = Math.cos(rotY + yOffset), sy = Math.sin(rotY + yOffset);
      const cx = Math.cos(rotX), sx = Math.sin(rotX);
      const fov = R * 1.6;
      const proj = points.map((p) => {
        const x1 = p.x * cy - p.z * sy;
        const z1 = p.x * sy + p.z * cy;
        const y1 = p.y * cx - z1 * sx;
        const z2 = p.y * sx + z1 * cx;
        const f = fov / (fov + z2 + R);
        return { x: w / 2 + x1 * f, y: h / 2 + y1 * f, z: z2, f, mix: p.mix, x3: x1, y3: y1 };
      });
      const maxDist = R * 0.32;
      ctx.lineWidth = 1;
      for (let i = 0; i < proj.length; i++) {
        const a = proj[i], pa = points[i];
        for (let j = i + 1; j < proj.length; j++) {
          const pb = points[j];
          const dx = pa.x - pb.x, dy = pa.y - pb.y, dz = pa.z - pb.z;
          const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (d < maxDist) {
            const b = proj[j];
            const depth = ((a.f + b.f) / 2) - 0.45;
            const alpha = (1 - d / maxDist) * Math.max(0, depth) * 0.55;
            if (alpha <= 0.01) continue;
            ctx.strokeStyle = `rgba(${c1[0]},${c1[1]},${c1[2]},${alpha.toFixed(3)})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      proj.sort((a, b) => b.z - a.z).forEach((p) => {
        const c = p.mix > 0.5 ? c1 : c2;
        const size = Math.max(0.6, p.f * 2.6);
        const alpha = Math.min(1, Math.max(0.08, (p.f - 0.35) * 1.5));
        ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${alpha.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, size, 0, Math.PI * 2); ctx.fill();
      });
    }

    function start() { if (!raf && visible && motionOn()) raf = requestAnimationFrame(frame); }

    setup();
    if (motionOn()) start(); else draw();

    window.addEventListener('resize', () => { setup(); if (!motionOn()) draw(); });
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      targetX = 0.25 + ((e.clientY - r.top) / r.height - 0.5) * 0.5;
      targetYOffset = ((e.clientX - r.left) / r.width - 0.5) * 0.6;
    });
    new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; start(); }).observe(hero);
    document.addEventListener('visibilitychange', () => { visible = !document.hidden; start(); });
    listeners.push(() => { c1 = hexToRgb(accent()); c2 = hexToRgb(accent2()); if (motionOn()) start(); else ctx.clearRect(0, 0, w, h); });
  })();

  /* ======================================================
     2. Hero 3D stage (photo + floating cards follow mouse)
     ====================================================== */
  (function heroStage() {
    const hero = document.getElementById('hero');
    const stage = document.querySelector('.hero-stage');
    if (!hero || !stage || !finePointer) return;
    hero.addEventListener('pointermove', (e) => {
      if (!motionOn()) return;
      const r = hero.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      stage.style.transform = `rotateY(${px * 18}deg) rotateX(${-py * 14}deg)`;
    });
    hero.addEventListener('pointerleave', () => { stage.style.transform = ''; });
  })();

  /* ======================================================
     3. Card tilt + glare
     ====================================================== */
  (function cardTilt() {
    if (!finePointer) return;
    const els = document.querySelectorAll('.skill-card, .project-card, .service-card, .testi-card, .stat, .contact-item');
    els.forEach((el) => {
      el.classList.add('tilt');
      const strength = el.classList.contains('stat') || el.classList.contains('contact-item') ? 6 : 9;
      el.addEventListener('pointermove', (e) => {
        if (!motionOn()) return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        el.style.transition = 'transform 0.08s linear, box-shadow 0.2s, border-color 0.2s';
        el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * strength}deg) rotateY(${(px - 0.5) * strength}deg) translateY(-4px)`;
        el.style.setProperty('--gx', px * 100 + '%');
        el.style.setProperty('--gy', py * 100 + '%');
        el.classList.add('tilting');
      });
      el.addEventListener('pointerleave', () => {
        el.style.transition = 'transform 0.45s ease, box-shadow 0.2s, border-color 0.2s';
        el.style.transform = '';
        el.classList.remove('tilting');
      });
    });
  })();

  /* ======================================================
     4. Interactive skills globe
     ====================================================== */
  (function skillsGlobe() {
    const globe = document.getElementById('skills-globe');
    if (!globe) return;
    const TAGS = [
      ['Java', 1], ['Spring Boot', 1], ['Angular', 1], ['TypeScript', 0], ['Oracle', 0], ['MySQL', 1],
      ['Azure SQL', 0], ['Microservices', 0], ['REST APIs', 0], ['JWT', 0], ['RBAC', 0], ['JUnit', 0],
      ['Hibernate', 0], ['Swing', 0], ['PHP', 0], ['JavaScript', 0], ['HTML5', 0], ['CSS3', 0],
      ['Bootstrap', 0], ['Vue.js', 0], ['Git', 0], ['IntelliJ', 0], ['SOLID', 0], ['OOP', 0]
    ];
    const n = TAGS.length;
    const golden = Math.PI * (3 - Math.sqrt(5));
    const nodes = TAGS.map(([label, core], i) => {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const phi = i * golden;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'globe-tag' + (core ? ' core' : '');
      btn.textContent = label;
      btn.setAttribute('aria-label', `${label} — find related projects`);
      globe.appendChild(btn);
      return { el: btn, label, x: Math.cos(phi) * r, y, z: Math.sin(phi) * r };
    });

    let ax = -0.3, ay = 0, vx = 0, vy = 0.004, dragging = false, moved = 0, lastX = 0, lastY = 0, hover = false;
    let visible = true, raf = 0;

    function render() {
      const R = globe.clientWidth * 0.38;
      const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
      nodes.forEach((p) => {
        const x1 = p.x * cy - p.z * sy;
        const z1 = p.x * sy + p.z * cy;
        const y1 = p.y * cx - z1 * sx;
        const z2 = p.y * sx + z1 * cx;
        const depth = (z2 + 1) / 2; // 0 back … 1 front
        const scale = 0.6 + depth * 0.55;
        p.el.style.transform = `translate(-50%, -50%) translate3d(${(x1 * R).toFixed(1)}px, ${(y1 * R).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        p.el.style.opacity = (0.22 + depth * 0.78).toFixed(2);
        p.el.style.zIndex = String(Math.round(depth * 100));
        p.el.style.pointerEvents = depth < 0.3 ? 'none' : '';
        p.el.tabIndex = depth < 0.3 ? -1 : 0;
      });
    }

    function frame() {
      raf = 0;
      if (!visible) return;
      if (!dragging) {
        const auto = motionOn() && !hover ? 0.004 : 0;
        vy += (auto - vy) * 0.03;
        vx *= 0.94;
        ay += vy; ax += vx;
        ax = Math.max(-1.2, Math.min(1.2, ax));
      }
      render();
      const idle = !dragging && Math.abs(vx) < 0.0001 && Math.abs(vy) < 0.0001;
      if (!idle) raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

    globe.addEventListener('pointerdown', (e) => {
      dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY;
      globe.classList.add('dragging');
      globe.setPointerCapture(e.pointerId);
      kick();
    });
    globe.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      vy = dx * 0.006; vx = -dy * 0.006;
      ay += vy; ax += vx;
      ax = Math.max(-1.2, Math.min(1.2, ax));
    });
    const endDrag = () => { dragging = false; globe.classList.remove('dragging'); kick(); };
    globe.addEventListener('pointerup', endDrag);
    globe.addEventListener('pointercancel', endDrag);
    globe.addEventListener('pointerenter', () => { hover = true; });
    globe.addEventListener('pointerleave', () => { hover = false; kick(); });

    // Click a technology → filter the projects grid
    globe.addEventListener('click', (e) => {
      const tag = e.target.closest('.globe-tag');
      if (!tag || moved > 6) return;
      const label = tag.textContent;
      const query = label.replace(' Boot', '').replace('HTML5', 'HTML').replace('CSS3', 'CSS');
      const cards = Array.from(document.querySelectorAll('.project-card'));
      const hits = cards.filter((c) => Array.from(c.querySelectorAll('.chip')).some((ch) => ch.textContent.trim().toLowerCase() === query.toLowerCase()));
      if (!hits.length) {
        if (window.portfolioToast) window.portfolioToast(`${label} is part of my daily work stack — no featured project tagged yet.`);
        return;
      }
      const all = document.querySelector('.filter-btn[data-filter="all"]');
      if (all) all.click();
      const search = document.getElementById('project-search');
      search.value = query;
      search.dispatchEvent(new Event('input'));
      document.getElementById('projects').scrollIntoView({ behavior: motionOn() ? 'smooth' : 'auto' });
      if (window.portfolioToast) window.portfolioToast(`Showing ${hits.length} project${hits.length > 1 ? 's' : ''} with ${label}`);
    });
    globe.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: [0, -0.15], ArrowRight: [0, 0.15], ArrowUp: [-0.15, 0], ArrowDown: [0.15, 0] }[e.key];
      if (!step || !e.target.classList.contains('globe-tag')) return;
      e.preventDefault();
      ax += step[0]; ay += step[1];
      render();
    });

    new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; kick(); }).observe(globe);
    window.addEventListener('resize', render);
    listeners.push(kick);
    render();
    kick();
  })();
})();
