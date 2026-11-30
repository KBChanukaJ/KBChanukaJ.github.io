/* ==========================================================
   Linux-style terminal for the portfolio
   Open with the >_ button, Ctrl+` or Ctrl+Alt+T. Type `help`.
   ========================================================== */
(function () {
  'use strict';

  const USER = 'visitor';
  const HOST = 'chanuka';
  const HOME = '/home/chanuka';
  const startedAt = Date.now();

  /* ---------- Helpers ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const linkify = (html) => html
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')
    .replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1">$1</a>');
  const cmdLink = (cmd, label) => `<button type="button" class="t-cmd" data-cmd="${esc(cmd)}">${esc(label || cmd)}</button>`;
  const pad = (s, n) => s + ' '.repeat(Math.max(0, n - s.length));

  /* ---------- Content ---------- */
  const LINKS = {
    github: 'https://github.com/KBChanukaJ',
    linkedin: 'https://www.linkedin.com/in/buddhi-chanuka-jayashan-b0aa57194/',
    twitter: 'https://twitter.com/buddhi_chanuka',
    instagram: 'https://www.instagram.com/chanukaj49/',
    whatsapp: 'https://wa.me/94711866883',
    fiverr: 'https://www.fiverr.com/s/xYdXD4',
    email: 'mailto:buddhichanuka@gmail.com'
  };

  const project = (title, type, tech, url, note) =>
    `# ${title}\n\nType:       ${type}\nTech:       ${tech}\nSource:     ${url}\n${note ? '\n' + note + '\n' : ''}`;

  const FS = {
    type: 'dir', children: {
      'about.txt': { type: 'file', content:
        'Kanaththage Buddhi Chanuka Jayashan  (Chanuka Jayashan)\n' +
        'Full-Stack Software Engineer — Colombo, Sri Lanka\n\n' +
        'Full-Stack Software Engineer with expertise in Java/Spring Boot and frontend\n' +
        'development (Angular, TypeScript). Proven ability to build end-to-end solutions\n' +
        'for FinTech applications, from scalable backend microservices to responsive UIs.\n\n' +
        'Combines strong OOP, SOLID principles and SQL optimization with polished\n' +
        'frontend skills for seamless system integration.\n\n' +
        'Personal skills:\n' +
        '  * Problem solving & critical thinking\n' +
        '  * Clear communication (English / Sinhala)\n' +
        '  * Collaboration & team leadership\n' +
        '  * Adaptability & continuous learning\n' +
        '  * Ownership, reliability & delivery focus\n' },
      'contact.txt': { type: 'file', content:
        'Email:     buddhichanuka@gmail.com\n' +
        'Phone:     +94 77 913 4741\n' +
        'WhatsApp:  https://wa.me/94711866883\n' +
        'LinkedIn:  ' + LINKS.linkedin + '\n' +
        'GitHub:    ' + LINKS.github + '\n\n' +
        'Tip: run `email` to write me a message.\n' },
      'services.txt': { type: 'file', content:
        '[1] Web Application Development  — Spring Boot + Angular\n' +
        '[2] Front-End Development        — Angular, HTML, JavaScript, CSS, Bootstrap\n' +
        '[3] Backend Development          — Java, Spring Boot, microservices\n' +
        '[4] CS Assignment Help           — concepts turned into working solutions\n\n' +
        'Hire me on Fiverr: ' + LINKS.fiverr + '\n' },
      'certifications.txt': { type: 'file', content:
        '* Introduction to Cybersecurity — CISCO Networking Academy (2022)\n' +
        '* Python for Beginners — University of Moratuwa (2024)\n' },
      skills: { type: 'dir', children: {
        'backend.txt': { type: 'file', content: 'Java, Spring Boot, Spring Framework, Microservices, RESTful APIs, JUnit\n' },
        'frontend.txt': { type: 'file', content: 'Angular, TypeScript, HTML5, CSS3, Bootstrap, Vue.js\n' },
        'data.txt': { type: 'file', content: 'Oracle, MySQL, Azure SQL — stored procedures, triggers, indexing, query tuning\n' },
        'security-ops.txt': { type: 'file', content: 'JWT, RBAC, Git, IntelliJ, API design, CI-friendly testing\n' }
      } },
      experience: { type: 'dir', children: {
        'central-finance.txt': { type: 'file', content:
          'Associate Software Engineer (FinTech)\nCentral Finance PLC — Colombo (Hybrid)\nFeb 2025 – Present\n\n' +
          '* Develop and maintain financial software with Angular frontends and Spring Boot\n  microservices, secure REST APIs, JWT auth and RBAC.\n' +
          '* Optimize Oracle DB with stored procedures, triggers, functions and sequences for\n  double-entry accounting, payments, refunds and EOD automation.\n' +
          '* Collaborate across teams on data integrity and reliability; mentor junior developers.\n' +
          '* Support UAT/QA cycles for quality and compliance.\n' },
        'navitsa.txt': { type: 'file', content:
          'Intern Software Engineer\nNAVITSA Technologies — Colombo (Hybrid)\nJun 2024 – Feb 2025\n\n' +
          'MyDent.lk — dental appointment booking\n' +
          '  * Spring Boot REST APIs with JWT authentication and MySQL\n' +
          '  * Responsive Angular + TypeScript + Bootstrap UI\n' +
          '  * Lean API contracts to reduce payloads and latency\n\n' +
          'Ledger Chimp — financial management platform\n' +
          '  * Scalable Java/Spring Boot APIs and microservices\n' +
          '  * Azure SQL Server/MySQL tuning with indexing and stored procedures\n' +
          '  * Angular frontends and JUnit tests (80% coverage)\n' }
      } },
      education: { type: 'dir', children: {
        'university.txt': { type: 'file', content:
          'BICT (Hons) — Bachelor of Information & Communication Technology\nUniversity of Ruhuna, Sri Lanka — 2020 to 2024\nGPA: 3.20 / 4.00\n' },
        'a-level.txt': { type: 'file', content: 'GCE Advanced Level — Lumbini College, Colombo 05 (2018)\nResults: 2 B, 1 C\n' },
        'o-level.txt': { type: 'file', content: 'GCE Ordinary Level — WP/Ho/Homagama Maha Vidyalaya (2015)\nResults: 5 A, 2 B, 1 C, 1 S\n' }
      } },
      projects: { type: 'dir', children: {
        'rmi-chat-app.md': { type: 'file', content: project('RMI Chat Application', 'Desktop', 'Java, Hibernate, Swing', 'https://github.com/KBChanukaJ/ChatApp') },
        'tecmis.md': { type: 'file', content: project('TECMIS', 'Desktop', 'Java, Swing', 'https://github.com/KBChanukaJ/TECMIS') },
        'clara-clothing.md': { type: 'file', content: project('Clara Clothing', 'Web', 'PHP, Blade, CSS', 'https://github.com/KBChanukaJ/Clothing-Management-application') },
        'musixcom.md': { type: 'file', content: project('Musixcom.lk', 'Web', 'PHP, CSS, JavaScript', 'https://github.com/KBChanukaJ/EComWeb_Musix.lk') },
        'monara-frontend.md': { type: 'file', content: project('Monara Creation — Front End', 'Web', 'Angular', 'https://github.com/KBChanukaJ/Inventory-Management') },
        'monara-backend.md': { type: 'file', content: project('Monara Creation — Back End', 'Web', 'Spring, MySQL', 'https://github.com/KBChanukaJ/Inventory_Management-Back_End-') },
        'hostel-backend.md': { type: 'file', content: project('Hostel Management System — Back End', 'Web', 'Spring, MySQL, advanced DB', 'https://github.com/Prabha-99/Hostal_Management_Backend') },
        'hostel-frontend.md': { type: 'file', content: project('Hostel Management System — Front End', 'Web', 'Angular', 'https://github.com/Prabha-99/Hostal_Management_Frontend') }
      } },
      recommendations: { type: 'dir', children: {
        'chathuranga-adhikari.txt': { type: 'file', content:
          'Mr. Chathuranga Adhikari — Lecturer (Temporary), Faculty of Technology, University of Ruhuna\n\n' +
          '"…Mr. Chanuka continues to impress me with his passion for knowledge, dedication to work\n' +
          'and the love of helping others. He was a quick learner… a trustworthy, reliable,\n' +
          'good-humored student and friend…"\n\nRead the full text in the Recommendations section (`goto recommendations`).\n' },
        'senani-rajapakshe.txt': { type: 'file', content:
          'Ms. Senani Rajapakshe — Manager, People\'s Bank Gangodawila (2019 – 2020)\n\n' +
          '"…He is honest, dependable and incredibly hardworking… a true team player, and always\n' +
          'fosters positive discussions and brings the best out of other employees."\n\n' +
          'Read the full text in the Recommendations section (`goto recommendations`).\n' }
      } },
      '.secret': { type: 'file', content:
        'You found the hidden file! 🎉\n\n' +
        '"The function of good software is to make the complex appear to be simple."\n\n' +
        'If you got this far, we should probably talk — run `email`.\n' }
    }
  };

  const SECTIONS = ['hero', 'about', 'skills', 'journey', 'certs', 'projects', 'github', 'services', 'recommendations', 'contact'];

  /* ---------- File system ---------- */
  let cwd = HOME;

  function normalize(path) {
    if (!path || path === '~') return HOME;
    if (path.startsWith('~/')) path = HOME + path.slice(1);
    if (!path.startsWith('/')) path = cwd + '/' + path;
    const parts = [];
    path.split('/').forEach((p) => {
      if (!p || p === '.') return;
      if (p === '..') parts.pop(); else parts.push(p);
    });
    return '/' + parts.join('/');
  }

  // Only /, /home and /home/chanuka exist; everything lives under HOME
  function lookup(abs) {
    if (abs === '/') return { type: 'dir', children: { home: { type: 'dir' }, bin: { type: 'dir' } } };
    if (abs === '/home') return { type: 'dir', children: { chanuka: FS } };
    if (abs === '/bin') return { type: 'dir', children: Object.fromEntries(Object.keys(COMMANDS).map((c) => [c, { type: 'exe' }])) };
    if (abs === HOME) return FS;
    if (!abs.startsWith(HOME + '/')) return null;
    let node = FS;
    for (const part of abs.slice(HOME.length + 1).split('/')) {
      if (!node || node.type !== 'dir' || !node.children[part]) return null;
      node = node.children[part];
    }
    return node;
  }

  const prettyPath = (abs) => (abs === HOME ? '~' : abs.startsWith(HOME + '/') ? '~' + abs.slice(HOME.length) : abs);
  const nameHtml = (name, node) => node.type === 'dir' ? `<span class="t-dir">${esc(name)}/</span>` : node.type === 'exe' ? `<span class="t-exe">${esc(name)}*</span>` : esc(name);

  /* ---------- DOM ---------- */
  const overlay = document.createElement('div');
  overlay.className = 'term-overlay';
  overlay.id = 'terminal';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Terminal');
  overlay.innerHTML = `
    <div class="term" id="term-window">
      <div class="term-bar">
        <div class="term-dots">
          <button type="button" class="d-close" aria-label="Close terminal" title="Close"></button>
          <button type="button" class="d-min" aria-label="Minimize terminal" title="Minimize"></button>
          <button type="button" class="d-max" aria-label="Maximize terminal" title="Maximize"></button>
        </div>
        <div class="term-title" id="term-title">${USER}@${HOST}: ~</div>
      </div>
      <div class="term-body" id="term-body" aria-live="polite">
        <div id="term-output"></div>
        <div class="term-line term-input-line">
          <span id="term-prompt"></span>
          <label class="term-input-wrap">
            <span class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Terminal command</span>
            <input class="term-input" id="term-input" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
          </label>
        </div>
      </div>
      <div class="term-hints">
        <button type="button" data-cmd="help">help</button>
        <button type="button" data-cmd="neofetch">neofetch</button>
        <button type="button" data-cmd="ls">ls</button>
        <button type="button" data-cmd="projects">projects</button>
        <button type="button" data-cmd="experience">experience</button>
        <button type="button" data-cmd="contact">contact</button>
        <button type="button" data-cmd="exit">exit</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);

  const term = overlay.querySelector('.term');
  const body = overlay.querySelector('#term-body');
  const out = overlay.querySelector('#term-output');
  const input = overlay.querySelector('#term-input');
  const promptEl = overlay.querySelector('#term-prompt');
  const titleEl = overlay.querySelector('#term-title');

  const promptHtml = () => `<span class="t-user">${USER}@${HOST}</span><span class="t-dim">:</span><span class="t-path">${esc(prettyPath(cwd))}</span><span class="t-dim">$</span>`;
  function refreshPrompt() {
    promptEl.innerHTML = promptHtml();
    titleEl.textContent = `${USER}@${HOST}: ${prettyPath(cwd)}`;
  }

  function print(html, cls) {
    const div = document.createElement('div');
    div.className = 'term-line' + (cls ? ' ' + cls : '');
    div.innerHTML = html;
    out.appendChild(div);
  }
  const printText = (text, cls) => print(linkify(esc(text)), cls);
  const err = (text) => print(esc(text), 't-red');
  const scrollDown = () => { body.scrollTop = body.scrollHeight; };

  /* ---------- Commands ---------- */
  const COMMANDS = {
    help: { desc: 'List available commands', run() {
      const groups = [
        ['Explore', ['about', 'skills', 'experience', 'education', 'projects', 'services', 'contact', 'social', 'neofetch']],
        ['Files', ['ls', 'cd', 'cat', 'tree', 'pwd', 'grep']],
        ['Actions', ['open', 'goto', 'email', 'theme', 'accent', 'motion', 'palette', 'ask', 'resume']],
        ['System', ['whoami', 'date', 'uptime', 'uname', 'history', 'echo', 'clear', 'man', 'exit']]
      ];
      groups.forEach(([title, cmds]) => {
        print(`<span class="t-purple t-bold">${title}</span>`);
        print('<div class="t-help">' + cmds.map((c) => `<span>  ${cmdLink(c)}</span><span class="t-dim">${esc(COMMANDS[c].desc)}</span>`).join('') + '</div>');
      });
      print('<span class="t-dim">Tip: Tab autocompletes, ↑/↓ browse history, Ctrl+L clears, click any yellow command.</span>');
    } },
    about: { desc: 'Who is Chanuka?', run: () => run('cat ~/about.txt', true) },
    whoami: { desc: 'Print the current user', run() {
      printText(USER);
      print(`<span class="t-dim">You're browsing Chanuka's portfolio. Run ${cmdLink('about')} to learn more.</span>`);
    } },
    pwd: { desc: 'Print working directory', run: () => printText(cwd) },
    ls: { desc: 'List directory contents', usage: 'ls [-a] [-l] [path]', run(args) {
      const flags = args.filter((a) => a.startsWith('-')).join('');
      const target = args.find((a) => !a.startsWith('-'));
      const abs = normalize(target || cwd);
      const node = lookup(abs);
      if (!node) return err(`ls: cannot access '${target}': No such file or directory`);
      if (node.type !== 'dir') return printText(target);
      let names = Object.keys(node.children || {}).sort((a, b) => a.replace(/^\./, '').localeCompare(b.replace(/^\./, '')));
      if (!flags.includes('a')) names = names.filter((n) => !n.startsWith('.'));
      if (flags.includes('l')) {
        print(`<span class="t-dim">total ${names.length}</span>`);
        names.forEach((n) => {
          const c = node.children[n];
          const perm = c.type === 'dir' ? 'drwxr-xr-x' : c.type === 'exe' ? '-rwxr-xr-x' : '-rw-r--r--';
          const size = c.type === 'file' ? String(c.content.length) : '4096';
          print(`<span class="t-dim">${perm} chanuka chanuka ${pad(size, 5)} Nov 30 2026</span> ${nameHtml(n, c)}`);
        });
      } else {
        print('<div class="t-grid">' + names.map((n) => `<span>${nameHtml(n, node.children[n])}</span>`).join('') + '</div>');
      }
    } },
    cd: { desc: 'Change directory', usage: 'cd [path]', run(args) {
      const abs = normalize(args[0] || '~');
      const node = lookup(abs);
      if (!node) return err(`cd: ${args[0]}: No such file or directory`);
      if (node.type !== 'dir') return err(`cd: ${args[0]}: Not a directory`);
      cwd = abs;
      refreshPrompt();
    } },
    cat: { desc: 'Show a file', usage: 'cat <file>', run(args) {
      if (!args.length) return err('cat: missing file operand — try `cat about.txt`');
      args.forEach((a) => {
        const node = lookup(normalize(a));
        if (!node) return err(`cat: ${a}: No such file or directory`);
        if (node.type === 'dir') return err(`cat: ${a}: Is a directory`);
        printText(node.content.replace(/\n$/, ''));
      });
    } },
    tree: { desc: 'Show the directory tree', usage: 'tree [path]', run(args) {
      const abs = normalize(args[0] || cwd);
      const node = lookup(abs);
      if (!node || node.type !== 'dir') return err(`tree: ${args[0] || cwd}: not a directory`);
      let dirs = 0, files = 0;
      print(`<span class="t-dir">${esc(prettyPath(abs))}</span>`);
      (function walk(n, prefix) {
        const names = Object.keys(n.children || {}).filter((k) => !k.startsWith('.'));
        names.forEach((k, i) => {
          const last = i === names.length - 1;
          const c = n.children[k];
          c.type === 'dir' ? dirs++ : files++;
          print(`<span class="t-dim">${prefix}${last ? '└── ' : '├── '}</span>${nameHtml(k, c)}`);
          if (c.type === 'dir' && c.children) walk(c, prefix + (last ? '    ' : '│   '));
        });
      })(node, '');
      print(`<span class="t-dim">\n${dirs} directories, ${files} files</span>`);
    } },
    grep: { desc: 'Search every file for text', usage: 'grep <text>', run(args) {
      const q = args.join(' ').toLowerCase();
      if (!q) return err('grep: usage: grep <text>');
      let hits = 0;
      (function walk(n, path) {
        Object.entries(n.children || {}).forEach(([k, c]) => {
          const p = path + '/' + k;
          if (c.type === 'dir') return walk(c, p);
          c.content.split('\n').forEach((line) => {
            if (line.toLowerCase().includes(q)) {
              hits++;
              const i = line.toLowerCase().indexOf(q);
              print(`<span class="t-purple">${esc(prettyPath(p))}</span><span class="t-dim">:</span>${esc(line.slice(0, i))}<span class="t-red t-bold">${esc(line.slice(i, i + q.length))}</span>${esc(line.slice(i + q.length))}`);
            }
          });
        });
      })(FS, HOME);
      if (!hits) print(`<span class="t-dim">No matches for "${esc(q)}".</span>`);
    } },
    skills: { desc: 'Tech stack overview', run() {
      Object.entries(FS.children.skills.children).forEach(([k, f]) => {
        print(`<span class="t-cyan t-bold">${pad(k.replace('.txt', ''), 14)}</span>${esc(f.content.trim())}`);
      });
    } },
    experience: { desc: 'Work history', run() {
      run('cat ~/experience/central-finance.txt', true);
      print('');
      run('cat ~/experience/navitsa.txt', true);
    } },
    education: { desc: 'Degrees & schooling', run() {
      ['university', 'a-level', 'o-level'].forEach((f, i) => { if (i) print(''); run(`cat ~/education/${f}.txt`, true); });
    } },
    projects: { desc: 'List projects (projects <name> for details)', usage: 'projects [name]', run(args) {
      const files = FS.children.projects.children;
      if (args[0]) {
        const key = Object.keys(files).find((k) => k.startsWith(args[0].toLowerCase()));
        if (!key) return err(`projects: no project matching "${args[0]}"`);
        return run(`cat ~/projects/${key}`, true);
      }
      Object.entries(files).forEach(([k, f]) => {
        const title = f.content.split('\n')[0].replace('# ', '');
        const tech = (f.content.match(/Tech:\s+(.*)/) || [])[1] || '';
        print(`${cmdLink('projects ' + k.replace('.md', ''), pad(k.replace('.md', ''), 17))} <span class="t-bold">${esc(title)}</span> <span class="t-dim">— ${esc(tech)}</span>`);
      });
      print(`<span class="t-dim">Click a name, or run ${cmdLink('goto projects')} to see screenshots.</span>`);
    } },
    services: { desc: 'What I can do for you', run: () => run('cat ~/services.txt', true) },
    contact: { desc: 'How to reach me', run: () => run('cat ~/contact.txt', true) },
    social: { desc: 'Social links', run() {
      ['github', 'linkedin', 'twitter', 'instagram', 'whatsapp', 'fiverr'].forEach((k) => {
        print(`<span class="t-cyan">${pad(k, 11)}</span><a href="${LINKS[k]}" target="_blank" rel="noopener">${esc(LINKS[k])}</a>`);
      });
      print(`<span class="t-dim">Run ${cmdLink('open github')} to open one in a new tab.</span>`);
    } },
    open: { desc: 'Open a link (github, linkedin, …)', usage: 'open <github|linkedin|twitter|instagram|whatsapp|fiverr|email>', run(args) {
      const key = (args[0] || '').toLowerCase();
      if (!LINKS[key]) return err(`open: unknown target "${args[0] || ''}". Options: ${Object.keys(LINKS).join(', ')}`);
      if (key === 'email') window.location.href = LINKS.email; else window.open(LINKS[key], '_blank', 'noopener');
      printText(`Opening ${key}…`);
    } },
    email: { desc: 'Write me an email', run() {
      window.location.href = LINKS.email + '?subject=' + encodeURIComponent('Hello from your terminal');
      printText('Opening your email app…');
    } },
    goto: { desc: 'Scroll the website to a section', usage: 'goto <section>', run(args) {
      const map = { home: 'hero', experience: 'journey', work: 'journey', education: 'journey', testimonials: 'recommendations' };
      const id = map[(args[0] || '').toLowerCase()] || (args[0] || '').toLowerCase();
      if (!SECTIONS.includes(id)) return err(`goto: unknown section. Options: home, ${SECTIONS.slice(1).join(', ')}`);
      printText(`Jumping to #${id}…`);
      setTimeout(() => { close(); document.getElementById(id).scrollIntoView({ behavior: 'smooth' }); }, 250);
    } },
    theme: { desc: 'Switch website theme', usage: 'theme [light|dark]', run(args) {
      const rootEl = document.documentElement;
      const current = rootEl.getAttribute('data-theme');
      const next = args[0] === 'light' || args[0] === 'dark' ? args[0] : current === 'dark' ? 'light' : 'dark';
      if (next !== current) document.getElementById('theme-toggle').click();
      printText(`Theme set to ${next}.`);
    } },
    ask: { desc: 'Ask a question in plain English', usage: 'ask <question>', run(args) {
      if (!args.length) return err('ask: usage: ask <question>  e.g. ask why should I hire you?');
      const answer = window.portfolioAsk ? window.portfolioAsk(args.join(' ')) : 'The assistant is not available.';
      printText(answer, 't-green');
    } },
    resume: { desc: 'Get my CV', run() {
      print(`My CV isn't public right now — run ${cmdLink('email')} and I'll send it over.`);
    } },
    neofetch: { desc: 'System info, portfolio style', run() {
      const theme = document.documentElement.getAttribute('data-theme');
      const logo = [
        '    .--.     ',
        '   |o_o |    ',
        '   |:_/ |    ',
        '  //   \\ \\   ',
        ' (|     | )  ',
        "/'\\_   _/`\\  ",
        '\\___)=(___/  '
      ].join('\n');
      const rows = [
        ['', `<span class="t-green t-bold">${USER}</span>@<span class="t-green t-bold">${HOST}</span>`],
        ['', '<span class="t-dim">-----------------</span>'],
        ['OS', 'PortfolioOS 2026 (Linux-style)'],
        ['Host', 'KBChanukaJ.github.io'],
        ['Kernel', 'html5-css3-es2022'],
        ['Uptime', uptimeText()],
        ['Shell', 'chsh 1.0'],
        ['Theme', theme],
        ['Role', 'Full-Stack Software Engineer'],
        ['Company', 'Central Finance PLC'],
        ['Location', 'Colombo, Sri Lanka'],
        ['Stack', 'Java · Spring Boot · Angular · Oracle'],
        ['Contact', 'buddhichanuka@gmail.com']
      ];
      const info = rows.map(([k, v]) => k ? `<span class="t-cyan t-bold">${k}</span>: ${linkify(v)}` : v).join('\n');
      const colors = ['#f85149', '#3fb950', '#d29922', '#58a6ff', '#bc8cff', '#39c5cf', '#c9d1d9']
        .map((c) => `<span class="t-bar" style="width:22px;background:${c}"></span>`).join('');
      print(`<div class="t-neo"><pre>${esc(logo)}</pre><div style="white-space:pre-wrap">${info}\n\n${colors}</div></div>`);
    } },
    date: { desc: 'Print the date and time', run: () => printText(new Date().toString()) },
    uptime: { desc: 'How long this tab has been open', run: () => printText('up ' + uptimeText()) },
    uname: { desc: 'System name', usage: 'uname [-a]', run(args) {
      printText(args[0] === '-a' ? `PortfolioOS ${HOST} 2026.11 html5-css3-es2022 ${navigator.platform || 'web'} GNU/Browser` : 'PortfolioOS');
    } },
    history: { desc: 'Show command history', run() {
      history.forEach((h, i) => print(`<span class="t-dim">${pad(String(i + 1), 4)}</span>${esc(h)}`));
    } },
    echo: { desc: 'Print text', usage: 'echo <text>', run: (args) => printText(args.join(' ')) },
    clear: { desc: 'Clear the screen', run: () => { out.innerHTML = ''; } },
    man: { desc: 'Manual for a command', usage: 'man <command>', run(args) {
      const c = COMMANDS[args[0]];
      if (!c) return err(args[0] ? `No manual entry for ${args[0]}` : 'What manual page do you want? e.g. man ls');
      print(`<span class="t-bold">NAME</span>\n    ${esc(args[0])} — ${esc(c.desc)}\n\n<span class="t-bold">USAGE</span>\n    ${esc(c.usage || args[0])}`);
    } },
    accent: { desc: 'Change the accent colour', usage: 'accent <teal|blue|violet|rose|amber>', run(args) {
      const s = window.portfolioSettings;
      if (!s) return err('accent: settings unavailable');
      const ids = s.accents.map((a) => a.id);
      if (!args[0] || !ids.includes(args[0].toLowerCase())) {
        print('Usage: accent ' + ids.map((id) => cmdLink('accent ' + id, id)).join(' | '));
        return;
      }
      const a = s.setAccent(args[0].toLowerCase());
      printText(`Accent colour set to ${a.name}.`);
    } },
    motion: { desc: 'Turn 3D & animations on or off', usage: 'motion <on|off>', run(args) {
      const s = window.portfolioSettings;
      if (!s) return err('motion: settings unavailable');
      const v = (args[0] || '').toLowerCase();
      if (v !== 'on' && v !== 'off') return printText(`3D & animations are ${s.motionIsOn() ? 'on' : 'off'}. Usage: motion on | motion off`);
      s.setMotion(v === 'on');
      printText(`3D & animations ${v}.`);
    } },
    palette: { desc: 'Open the command palette (Ctrl+K)', run() {
      close();
      if (window.openPalette) setTimeout(window.openPalette, 80);
    } },
    exit: { desc: 'Close the terminal', run: () => close() },
    // Hidden fun ones (not listed in help)
    matrix: { hidden: true, desc: 'follow the white rabbit', run() {
      if (!window.portfolioMatrix) return err('matrix: not available');
      printText('Follow the white rabbit… 🐇');
      setTimeout(() => { close(); window.portfolioMatrix(); }, 400);
    } },
    sudo: { hidden: true, desc: 'nope', run: () => err(`${USER} is not in the sudoers file. This incident will be reported. 😄`) },
    rm: { hidden: true, desc: 'nope', run: () => err('rm: permission denied — this portfolio is read-only 🙂') },
    vim: { hidden: true, desc: 'editor', run: () => printText("You're safe — no vim here, so no need to remember :q!") },
    nano: { hidden: true, desc: 'editor', run: () => printText('Editing is disabled in this read-only portfolio.') },
    hello: { hidden: true, desc: 'hi', run: () => printText('Hello! 👋 Type `help` to get started.') },
    ll: { hidden: true, desc: 'alias for ls -l', run: (args) => COMMANDS.ls.run(['-l', ...args]) }
  };
  COMMANDS.hi = COMMANDS.hello;

  function uptimeText() {
    const s = Math.floor((Date.now() - startedAt) / 1000);
    const m = Math.floor(s / 60);
    return m ? `${m} min, ${s % 60} sec` : `${s} sec`;
  }

  /* ---------- Runner ---------- */
  const HIST_KEY = 'term-history';
  let history = [];
  try { history = JSON.parse(localStorage.getItem(HIST_KEY) || '[]'); } catch (e) { history = []; }
  let histIndex = history.length;

  function run(line, silent) {
    const trimmed = line.trim();
    if (!silent) print(`${promptHtml()} ${esc(line)}`);
    if (!trimmed) return;
    if (!silent) {
      if (history[history.length - 1] !== trimmed) history.push(trimmed);
      history = history.slice(-100);
      localStorage.setItem(HIST_KEY, JSON.stringify(history));
      histIndex = history.length;
    }
    // Support simple chaining with && and ;
    if (/&&|;/.test(trimmed) && !silent) {
      trimmed.split(/&&|;/).forEach((part) => run(part.trim(), true));
      return;
    }
    const [name, ...args] = trimmed.split(/\s+/);
    const cmd = COMMANDS[name.toLowerCase()];
    if (cmd) cmd.run(args);
    else print(`<span class="t-red">${esc(name)}: command not found.</span> <span class="t-dim">Type ${cmdLink('help')} to see what's available.</span>`);
  }

  /* ---------- Tab completion ---------- */
  function complete() {
    const value = input.value;
    const parts = value.split(/\s+/);
    if (parts.length === 1) {
      const matches = Object.keys(COMMANDS).filter((c) => !COMMANDS[c].hidden && c.startsWith(parts[0]));
      if (matches.length === 1) input.value = matches[0] + ' ';
      else if (matches.length > 1) { print(`${promptHtml()} ${esc(value)}`); print('<div class="t-grid">' + matches.map((m) => `<span class="t-exe">${m}</span>`).join('') + '</div>'); }
    } else {
      const word = parts[parts.length - 1];
      const slash = word.lastIndexOf('/');
      const dirPart = slash >= 0 ? word.slice(0, slash + 1) : '';
      const base = slash >= 0 ? word.slice(slash + 1) : word;
      const dir = lookup(normalize(dirPart || '.'));
      if (!dir || dir.type !== 'dir') return;
      const matches = Object.keys(dir.children || {}).filter((n) => n.startsWith(base) && (base.startsWith('.') || !n.startsWith('.')));
      if (matches.length === 1) {
        const c = dir.children[matches[0]];
        parts[parts.length - 1] = dirPart + matches[0] + (c.type === 'dir' ? '/' : ' ');
        input.value = parts.join(' ');
      } else if (matches.length > 1) {
        print(`${promptHtml()} ${esc(value)}`);
        print('<div class="t-grid">' + matches.map((m) => `<span>${nameHtml(m, dir.children[m])}</span>`).join('') + '</div>');
      }
    }
    scrollDown();
  }

  /* ---------- Input handling ---------- */
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      run(input.value);
      input.value = '';
      scrollDown();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      complete();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (histIndex > 0) { histIndex--; input.value = history[histIndex]; }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIndex < history.length - 1) { histIndex++; input.value = history[histIndex]; }
      else { histIndex = history.length; input.value = ''; }
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      out.innerHTML = '';
    } else if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      if (window.getSelection().toString()) return; // allow copying
      e.preventDefault();
      print(`${promptHtml()} ${esc(input.value)}^C`);
      input.value = '';
      scrollDown();
    }
  });

  overlay.addEventListener('click', (e) => {
    const cmdBtn = e.target.closest('[data-cmd]');
    if (cmdBtn) {
      run(cmdBtn.dataset.cmd);
      scrollDown();
      input.focus();
      return;
    }
    if (e.target === overlay) return close();
    if (e.target.closest('.term-body') && !window.getSelection().toString() && !e.target.closest('a')) input.focus();
  });

  overlay.querySelector('.d-close').addEventListener('click', close);
  overlay.querySelector('.d-min').addEventListener('click', close);
  overlay.querySelector('.d-max').addEventListener('click', () => { term.classList.toggle('maximized'); input.focus(); });
  overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  /* ---------- Open / close ---------- */
  let booted = false;
  let lastFocus = null;

  function boot() {
    const banner = [
      '  ___ _                 _         ',
      ' / __| |_  __ _ _ _ _  _| |____ _ ',
      "| (__| ' \\/ _` | ' \\ || | / / _` |",
      ' \\___|_||_\\__,_|_||_\\_,_|_\\_\\__,_|'
    ].join('\n');
    print(`<pre class="t-banner">${esc(banner)}</pre>`);
    print('');
    print(`<span class="t-dim">Last login: ${esc(new Date().toDateString())} on ttys001</span>`);
    print(`Welcome to <span class="t-green t-bold">Chanuka Jayashan's</span> portfolio terminal.`);
    print(`Type ${cmdLink('help')} to see commands, or try ${cmdLink('neofetch')}, ${cmdLink('ls')}, ${cmdLink('projects')}.`);
    print('');
  }

  function open() {
    if (overlay.classList.contains('open')) return input.focus();
    lastFocus = document.activeElement;
    if (!booted) { booted = true; boot(); }
    refreshPrompt();
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    input.focus();
    setTimeout(() => { input.focus(); scrollDown(); }, 60);
  }

  function close() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  window.openTerminal = open;

  document.querySelectorAll('[data-open-terminal]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); open(); }));
  document.addEventListener('keydown', (e) => {
    const isBacktick = e.key === '`' || e.code === 'Backquote';
    if ((e.ctrlKey && isBacktick) || (e.ctrlKey && e.altKey && e.key.toLowerCase() === 't')) {
      e.preventDefault();
      overlay.classList.contains('open') ? close() : open();
    }
  });
  if (location.hash === '#terminal') open();
  refreshPrompt();
})();
