/* Chanuka Jayashan — portfolio interactions (no dependencies) */
(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Toast ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  /* ---------- Theme ---------- */
  const root = document.documentElement;
  const themeBtn = $('#theme-toggle');
  function paintThemeButton() {
    const dark = root.getAttribute('data-theme') === 'dark';
    themeBtn.innerHTML = `<i class="bi ${dark ? 'bi-sun' : 'bi-moon-stars'}" aria-hidden="true"></i>`;
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  }
  paintThemeButton();
  themeBtn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    paintThemeButton();
  });

  /* ---------- Header, progress bar, back-to-top ---------- */
  const header = $('#header');
  const progress = $('.scroll-progress');
  const backToTop = $('#back-to-top');
  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 20);
    backToTop.classList.toggle('show', y > 600);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const menuBtn = $('#menu-btn');
  const navLinks = $('#nav-links');
  function setMenu(open) {
    navLinks.classList.toggle('open', open);
    header.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menuBtn.innerHTML = `<i class="bi ${open ? 'bi-x-lg' : 'bi-list'}" aria-hidden="true"></i>`;
  }
  menuBtn.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
  $$('a', navLinks).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Active nav link ---------- */
  const linkFor = {};
  $$('a', navLinks).forEach((a) => { linkFor[a.getAttribute('href').slice(1)] = a; });
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      $$('a', navLinks).forEach((a) => a.classList.remove('active'));
      const link = linkFor[entry.target.id];
      if (link) link.classList.add('active');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id], #hero').forEach((s) => spy.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('in'));
  } else {
    const ro = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('in'); ro.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => ro.observe(el));
  }

  /* ---------- Typing effect ---------- */
  const typedEl = $('#typed');
  const roles = ['Full-Stack Developer', 'Java & Spring Boot Engineer', 'Angular Developer', 'FinTech Software Engineer'];
  if (!reduceMotion) {
    let r = 0, c = roles[0].length, deleting = true;
    (function tick() {
      const word = roles[r];
      typedEl.textContent = word.slice(0, c);
      let delay = deleting ? 45 : 85;
      if (deleting) {
        c--;
        if (c < 0) { deleting = false; r = (r + 1) % roles.length; c = 0; delay = 300; }
      } else {
        c++;
        if (c > roles[r].length) { deleting = true; c = roles[r].length; delay = 1800; }
      }
      setTimeout(tick, delay);
    })();
  }

  /* ---------- Tabs ---------- */
  const tabs = $$('[role="tab"]');
  function selectTab(tab) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      panel.hidden = !on;
      if (on) $$('.reveal', panel).forEach((el) => el.classList.add('in'));
    });
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      selectTab(next);
      next.focus();
    });
  });

  /* ---------- Project filter + search ---------- */
  const cards = $$('.project-card');
  const filterBtns = $$('.filter-btn');
  const search = $('#project-search');
  const empty = $('#projects-empty');
  let currentFilter = 'all';
  function applyProjects() {
    const q = search.value.trim().toLowerCase();
    let shown = 0;
    // If the query is exactly a technology name (e.g. "Java"), match that tag only — not "JavaScript"
    const chipsOf = (card) => $$('.chip', card).map((c) => c.textContent.trim().toLowerCase());
    const exactTech = !!q && cards.some((card) => chipsOf(card).includes(q));
    cards.forEach((card) => {
      const typeOk = currentFilter === 'all' || card.dataset.type === currentFilter;
      const textOk = !q || (exactTech ? chipsOf(card).includes(q) : card.textContent.toLowerCase().includes(q));
      const show = typeOk && textOk;
      card.hidden = !show;
      if (show) { shown++; card.classList.add('in'); }
    });
    empty.hidden = shown > 0;
  }
  filterBtns.forEach((btn) => btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    applyProjects();
  }));
  search.addEventListener('input', applyProjects);

  /* ---------- Lightbox ---------- */
  const lightbox = $('#lightbox');
  const lbImg = $('#lightbox-img');
  const lbCap = $('#lightbox-cap');
  $$('.project-thumb').forEach((btn) => btn.addEventListener('click', () => {
    const title = btn.closest('.project-card').querySelector('h3').textContent;
    lbImg.src = btn.dataset.full;
    lbImg.alt = title + ' screenshot';
    lbCap.textContent = title;
    if (typeof lightbox.showModal === 'function') lightbox.showModal();
    else window.open(btn.dataset.full, '_blank');
  }));
  $('.lb-close', lightbox).addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });

  /* ---------- Read more ---------- */
  $$('.read-more').forEach((btn) => {
    const text = btn.previousElementSibling;
    if (text.scrollHeight <= text.clientHeight + 4) { btn.hidden = true; return; }
    btn.addEventListener('click', () => {
      const open = text.classList.toggle('clamped') === false;
      btn.textContent = open ? 'Show less' : 'Read more';
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* ---------- Copy to clipboard ---------- */
  $$('[data-copy]').forEach((btn) => btn.addEventListener('click', async () => {
    const value = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
      toast('Copied: ' + value);
      btn.innerHTML = '<i class="bi bi-check2"></i>';
      setTimeout(() => { btn.innerHTML = '<i class="bi bi-clipboard"></i>'; }, 1500);
    } catch (err) {
      toast(value);
    }
  }));

  /* ---------- Contact form (sent to my inbox via FormSubmit) ---------- */
  const form = $('#contact-form');
  const TO = 'buddhichanuka@gmail.com';
  // FormSubmit forwards the form to this address. The very first message
  // triggers a one-time "Activate form" email that must be confirmed.
  const ENDPOINT = 'https://formsubmit.co/ajax/' + TO;
  const submitBtn = form.querySelector('button[type="submit"]');
  const statusEl = $('#form-status');
  function setStatus(kind, html) {
    statusEl.className = 'form-status ' + kind;
    statusEl.innerHTML = html;
    statusEl.hidden = !html;
  }
  function setError(input, msg) {
    const field = input.closest('.field');
    field.classList.toggle('invalid', !!msg);
    field.querySelector('.error').textContent = msg || '';
    return !msg;
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.elements._honey.value) return; // spam bot filled the hidden field
    const name = form.elements.name, email = form.elements.email, subject = form.elements.subject, message = form.elements.message;
    let ok = true;
    ok = setError(name, name.value.trim() ? '' : 'Please enter your name.') && ok;
    ok = setError(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? '' : 'Please enter a valid email.') && ok;
    ok = setError(message, message.value.trim().length >= 10 ? '' : 'Please write at least a few words.') && ok;
    if (!ok) { form.querySelector('.invalid input, .invalid textarea').focus(); return; }

    const subj = subject.value.trim() || 'Hello from your website';
    const mailto = `mailto:${TO}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(`${message.value.trim()}\n\n— ${name.value.trim()} (${email.value.trim()})`)}`;
    const fallback = `You can also email me directly at <a href="${mailto}">${TO}</a>.`;

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="bi bi-hourglass-split"></i> Sending…';
    setStatus('', '');
    // The mail service can take a minute or more to answer: keep waiting
    // (the message usually still arrives), but tell the visitor what's going on.
    const ctrl = new AbortController();
    const slowTimer = setTimeout(() => {
      setStatus('wait', '<i class="bi bi-hourglass-split"></i> Still sending: the mail service is slow right now and this can take up to a couple of minutes. Please keep this page open.');
    }, 15000);
    const timer = setTimeout(() => ctrl.abort(), 180000);
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: name.value.trim(),
          email: email.value.trim(),
          message: message.value.trim(),
          _subject: `Portfolio message: ${subj}`,
          _replyto: email.value.trim(),
          _template: 'table',
          _captcha: 'false'
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && String(data.success) === 'true') {
        setStatus('ok', '<i class="bi bi-check-circle"></i> Thanks! Your message has been sent — I\'ll get back to you soon.');
        form.reset();
        toast('Message sent');
      } else {
        const reason = data.message ? data.message.replace(/[<>&]/g, '') + ' ' : '';
        setStatus('err', `<i class="bi bi-exclamation-triangle"></i> Sorry, the message couldn't be sent. ${reason}${fallback}`);
      }
    } catch (err) {
      const why = err.name === 'AbortError'
        ? 'The mail service didn\'t confirm in time (your message may still arrive).'
        : 'Couldn\'t reach the mail service.';
      setStatus('err', `<i class="bi bi-wifi-off"></i> ${why} <a class="form-mailto" href="${mailto}"><i class="bi bi-envelope"></i> Send it from your email app</a> instead, or write to <a href="mailto:${TO}">${TO}</a>.`);
    } finally {
      clearTimeout(timer);
      clearTimeout(slowTimer);
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="bi bi-send"></i> Send message';
    }
  });
  $$('.field input, .field textarea', form).forEach((el) => el.addEventListener('input', () => setError(el, '')));

  /* ---------- Footer year ---------- */
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Chatbot ---------- */
  const kb = {
    name: "My name is Kanaththage Buddhi Chanuka Jayashan, but I go by Chanuka Jayashan.",
    email: "You can reach me at buddhichanuka@gmail.com",
    phone: "My phone number is +94 77 913 4741",
    location: "I'm based in Colombo, Sri Lanka.",
    github: "My GitHub username is KBChanukaJ — you can find my projects at github.com/KBChanukaJ.",
    linkedin: "You can find me on LinkedIn at linkedin.com/in/buddhi-chanuka-jayashan-b0aa57194/",
    summary: "I'm a Full-Stack Software Engineer with expertise in Java/Spring Boot and frontend development (Angular, TypeScript). I build end-to-end solutions for FinTech applications, from scalable backend microservices to responsive UIs.",
    skills: "My skills include:\n• Backend: Spring Boot, Spring Framework, JUnit, Microservices, Java\n• Frontend: Angular, TypeScript, HTML5/CSS3, Bootstrap, Vue.js\n• Databases: MySQL, Oracle DB, Azure SQL\n• Principles: OOP, SOLID, Design Patterns\n• Tools: RESTful APIs, Git, IntelliJ, JWT & RBAC security",
    backend: "I specialize in scalable backend systems with Java and Spring Boot — RESTful APIs, microservices architecture and JUnit testing.",
    frontend: "I build responsive, dynamic interfaces with Angular and TypeScript, plus HTML5, CSS3 and Bootstrap. I also have experience with Vue.js.",
    database: "I work with MySQL, Oracle and Azure SQL — optimizing queries and writing stored procedures, triggers, functions and sequences.",
    current: "I'm an Associate Software Engineer (FinTech) at Central Finance PLC since February 2025.\n• Angular + Spring Boot financial software\n• Secure REST APIs with JWT and RBAC\n• Oracle DB tuning: stored procedures, triggers, sequences\n• Double-entry accounting, payments, refunds and EOD automation\n• Mentoring junior developers and supporting UAT/QA",
    previous: "I was an Intern Software Engineer at NAVITSA Technologies (Jun 2024 – Feb 2025), working on:\n\n1. MyDent.lk — dental appointment booking (Spring Boot, JWT, MySQL, Angular)\n2. Ledger Chimp — financial management platform (Java/Spring Boot microservices, Azure SQL/MySQL tuning, JUnit with 80% coverage)",
    education: "I graduated from the University of Ruhuna with a BICT (Hons) — Bachelor of Information & Communication Technology (2020–2024), GPA 3.20/4.00.\n\nBefore that: GCE A/L at Lumbini College, Colombo 05 (2018) and GCE O/L at Homagama Maha Vidyalaya (2015).",
    projects: "Some of my projects:\n• RMI Chat Application (Java, Hibernate, Swing)\n• TECMIS (Java, Swing)\n• Clara Clothing (PHP, Blade)\n• Musixcom.lk (PHP, JavaScript)\n• Monara Creation inventory system (Angular + Spring/MySQL)\n• Hostel Management System (Angular + Spring/MySQL)\n• Automated theorem proving for triangle congruence (OpenCV, Google Cloud Vision, Roboflow)\n\nScroll to the Projects section to see them all.",
    certifications: "My certifications:\n1. Introduction to Cybersecurity — CISCO Networking Academy (2022)\n2. Python for Beginners — University of Moratuwa (2024)",
    languages: "I speak English and Sinhala (mother tongue).",
    achievements: "I took part in INSURGEX 1.0 (University of Ruhuna, 2024), served as Junior Treasurer of the ICT Society (2023–2024) and Committee Member (2022–2023), and played on the Faculty Badminton team (2022–2024).",
    references: "For references, please contact me by email at buddhichanuka@gmail.com and I'll share them.",
    services: "I offer:\n• Web application development (Spring Boot & Angular)\n• Front-end development\n• Backend development (Java, microservices)\n• Computer science assignment help\n\nSee the Services section for Fiverr links.",
    availability: "I work full-time at Central Finance PLC. For freelance projects or consulting, email me at buddhichanuka@gmail.com.",
    whyHire: "I bring:\n• Full-stack expertise (backend + frontend)\n• FinTech domain experience\n• Strong OOP, SOLID and design-pattern foundations\n• Database optimization (MySQL, Oracle)\n• Security implementation (JWT, RBAC)\n• Testing focus and mentoring skills",
    fintech: "At Central Finance PLC I work on financial software handling high-volume transactions, double-entry accounting, payments, refunds and End-of-Day automation, secured with JWT and RBAC.",
    security: "I implement JWT-based authentication and role-based access control (RBAC) to protect sensitive data, and follow secure API design practices.",
    testing: "I write unit tests with JUnit (80% coverage on Ledger Chimp) and support UAT and QA cycles.",
    cv: "My CV isn't available for download on the site right now — email buddhichanuka@gmail.com and I'll send it to you.",
    hobbies: "I enjoy badminton — I played for the Faculty Badminton team at the University of Ruhuna — and I'm active in the ICT Society.",
    help: "I can tell you about my skills, current job, previous experience, education, projects, certifications, services, availability and contact details. Just ask!"
  };

  const patterns = [
    { k: ['your name', 'who are you', 'name'], r: kb.name },
    { k: ['email', 'e-mail', 'mail'], r: kb.email },
    { k: ['phone', 'number', 'call', 'mobile', 'telephone', 'contact'], r: kb.phone },
    { k: ['location', 'address', 'where', 'city', 'colombo', 'sri lanka', 'live'], r: kb.location },
    { k: ['github', 'repository', 'repos'], r: kb.github },
    { k: ['linkedin', 'linked in'], r: kb.linkedin },
    { k: ['summary', 'about', 'tell me about', 'introduce', 'overview'], r: kb.summary },
    { k: ['skill', 'technology', 'technologies', 'tech', 'expertise', 'stack'], r: kb.skills },
    { k: ['backend', 'spring', 'java', 'microservice', 'api'], r: kb.backend },
    { k: ['frontend', 'front-end', 'angular', 'typescript', 'vue', 'ui'], r: kb.frontend },
    { k: ['database', 'mysql', 'oracle', 'sql'], r: kb.database },
    { k: ['current job', 'current work', 'central finance', 'experience', 'work', 'job', 'company', 'role', 'position'], r: kb.current },
    { k: ['previous', 'intern', 'navitsa', 'mydent', 'ledger chimp', 'past'], r: kb.previous },
    { k: ['education', 'degree', 'university', 'ruhuna', 'gpa', 'bict', 'study', 'studied', 'a level', 'o level', 'school'], r: kb.education },
    { k: ['project', 'portfolio', 'built', 'inventory', 'hostel', 'theorem'], r: kb.projects },
    { k: ['certification', 'certificate', 'certified', 'cybersecurity', 'python'], r: kb.certifications },
    { k: ['language', 'speak', 'english', 'sinhala'], r: kb.languages },
    { k: ['achievement', 'award', 'society', 'insurgex'], r: kb.achievements },
    { k: ['reference', 'referee'], r: kb.references },
    { k: ['service', 'offer', 'fiverr'], r: kb.services },
    { k: ['available', 'availability', 'freelance', 'consult'], r: kb.availability },
    { k: ['why hire', 'why should i hire', 'hire you', 'strength', 'different'], r: kb.whyHire },
    { k: ['fintech', 'finance', 'financial', 'banking'], r: kb.fintech },
    { k: ['security', 'jwt', 'rbac', 'auth'], r: kb.security },
    { k: ['testing', 'junit', 'test', 'qa', 'coverage'], r: kb.testing },
    { k: ['cv', 'resume', 'curriculum'], r: kb.cv },
    { k: ['hobby', 'hobbies', 'interest', 'badminton', 'sport'], r: kb.hobbies },
    { k: ['help', 'what can you', 'what do you know'], r: kb.help }
  ];

  function reply(text) {
    const msg = text.toLowerCase().trim();
    if (/^(hi|hello|hey|greetings|good (morning|afternoon|evening))\b/.test(msg)) return "Hello! 👋 How can I help you learn about Chanuka today?";
    if (/^(thanks|thank you|bye|goodbye|see you)\b/.test(msg)) return "You're welcome! Feel free to ask anything else. 😊";
    // Pick the pattern with the longest (most specific) matching keyword
    let best = null, bestLen = 0;
    patterns.forEach((p) => p.k.forEach((kw) => {
      if (kw.length > bestLen && msg.includes(kw)) { best = p; bestLen = kw.length; }
    }));
    return best ? best.r : "I'm not sure about that one. Try asking about my skills, current job, projects, education or how to contact me.";
  }
  // Shared with the terminal's `ask` command
  window.portfolioAsk = reply;
  window.portfolioToast = toast;

  const chatWin = $('#chat-window');
  const chatToggle = $('#chat-toggle');
  const chatMsgs = $('#chat-messages');
  const chatForm = $('#chat-form');
  const chatInput = $('#chat-input');
  let greeted = false;

  function addMsg(text, who) {
    const div = document.createElement('div');
    div.className = 'msg ' + who;
    div.textContent = text;
    chatMsgs.appendChild(div);
    chatMsgs.scrollTop = chatMsgs.scrollHeight;
    return div;
  }
  function botSay(text) {
    const typing = document.createElement('div');
    typing.className = 'msg bot typing';
    typing.innerHTML = '<span></span><span></span><span></span>';
    chatMsgs.appendChild(typing);
    chatMsgs.scrollTop = chatMsgs.scrollHeight;
    setTimeout(() => { typing.remove(); addMsg(text, 'bot'); }, reduceMotion ? 0 : 550);
  }
  function ask(text) {
    if (!text.trim()) return;
    addMsg(text, 'user');
    botSay(reply(text));
  }
  function setChat(open) {
    chatWin.hidden = !open;
    chatToggle.setAttribute('aria-expanded', String(open));
    chatToggle.setAttribute('aria-label', open ? 'Close chat' : 'Open chat');
    chatToggle.innerHTML = `<i class="bi ${open ? 'bi-x-lg' : 'bi-chat-dots-fill'}"></i>`;
    if (open) {
      if (!greeted) { greeted = true; botSay("Hi there! 👋 I'm Chanuka's assistant. Ask me about his skills, experience, projects or how to get in touch — or tap a suggestion below."); }
      setTimeout(() => chatInput.focus(), 50);
    }
  }
  chatToggle.addEventListener('click', () => setChat(chatWin.hidden));
  $('#chat-close').addEventListener('click', () => { setChat(false); chatToggle.focus(); });
  chatWin.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setChat(false); chatToggle.focus(); } });
  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    ask(chatInput.value);
    chatInput.value = '';
  });
  $$('#chat-suggest button').forEach((b) => b.addEventListener('click', () => ask(b.textContent)));
})();
