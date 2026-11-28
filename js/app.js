/* ==========================================================================
   Resume & Cover Letter Generator
   Everything is saved in the browser (localStorage). Nothing is uploaded.
   ========================================================================== */

const STORAGE_KEY = 'resume-letter-builder';
const PAGE_WIDTH = 794;   // A4 width in CSS pixels
const PAGE_HEIGHT = 1123; // A4 height in CSS pixels

const COLORS = ['#1e3a5f', '#1d4ed8', '#0f766e', '#1e293b', '#3730a3', '#701a3c', '#b45309'];
const RAINBOW = 'conic-gradient(#ef4444, #eab308, #22c55e, #3b82f6, #a855f7, #ef4444)';

const RESUME_TEMPLATES = [
  ['executive', 'Executive'], ['classic', 'Classic'], ['minimal', 'Minimal'],
  ['timeline', 'Timeline'], ['bold', 'Bold'], ['sidebar', 'Sidebar'],
  ['banner', 'Banner'], ['split', 'Split']
];
const LETTER_TEMPLATES = [
  ['executive', 'Executive'], ['banner', 'Banner'], ['accentbar', 'Accent Bar']
];

// [key, label, full width?]
const PERSONAL_FIELDS = [
  ['name', 'Full name', true], ['title', 'Job title', true],
  ['email', 'Email'], ['phone', 'Phone'],
  ['location', 'Location'], ['link', 'LinkedIn / GitHub']
];
const ENTRY_FIELDS = [
  ['title', 'Title'], ['subtitle', 'Company / Institution'],
  ['location', 'Location'], ['dates', 'Dates'],
  ['url', 'URL (optional)'], ['bullets', 'Highlights (one per line)', true]
];

// Cover letter form. A field with "rows" is a textarea.
const LETTER_GROUPS = [
  { title: 'Your details', fields: [
    { key: 'name', label: 'Full name', wide: true },
    { key: 'title', label: 'Role / headline', wide: true },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'location', label: 'Location' },
    { key: 'link', label: 'GitHub / Portfolio' }
  ] },
  { title: 'Recipient', fields: [
    { key: 'date', label: 'Date' },
    { key: 'recipient', label: 'Hiring manager' },
    { key: 'company', label: 'Company' },
    { key: 'companyLocation', label: 'Company location' },
    { key: 'subject', label: 'Subject / position', wide: true }
  ] },
  { title: 'Letter body', fields: [
    { key: 'salutation', label: 'Salutation', wide: true },
    { key: 'opening', label: 'Opening paragraph', rows: 3, wide: true },
    { key: 'bullets', label: 'Highlights (one per line)', rows: 4, wide: true },
    { key: 'body', label: 'Value paragraph', rows: 3, wide: true },
    { key: 'closing', label: 'Closing paragraph', rows: 2, wide: true },
    { key: 'signoff', label: 'Sign-off', wide: true }
  ] }
];

/* ---------- State ---------- */

function emptyResume() {
  return {
    template: 'executive',
    color: COLORS[0],
    personal: { name: '', title: '', email: '', phone: '', location: '', link: '' },
    sections: []
  };
}

function emptyLetter() {
  return {
    template: 'executive',
    color: COLORS[0],
    name: '', title: '', email: '', phone: '', location: '', link: '',
    date: '', recipient: 'Hiring Manager', company: '', companyLocation: '', subject: '',
    salutation: 'Dear Hiring Team,', opening: '', bullets: '', body: '', closing: '', signoff: 'Sincerely,'
  };
}

let resume = emptyResume();
let letter = emptyLetter();
let activeDoc = 'resume';   // 'resume' | 'letter'
let mobileView = 'edit';    // 'edit' | 'preview' (small screens only)

/* ---------- Small helpers ---------- */

const $ = id => document.getElementById(id);

function esc(value) {
  return String(value || '').replace(/[&<>"]/g, ch => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]
  ));
}

function splitLines(text) {
  return String(text || '').split('\n').map(line => line.trim()).filter(Boolean);
}

function fullUrl(url) {
  const value = String(url || '').trim();
  if (!value) return '';
  return /^https?:\/\//i.test(value) ? value : 'https://' + value;
}

function makeId() {
  return Math.random().toString(36).slice(2, 8);
}

function docState(doc) {
  return doc === 'resume' ? resume : letter;
}

function newEntry() {
  return { title: '', subtitle: '', location: '', dates: '', url: '', bullets: '' };
}

function newSection(title, type, extra) {
  return Object.assign({
    id: makeId(),
    title,
    type,                                   // 'entries' | 'list' | 'skills' | 'text'
    text: '',                               // used by list / skills / text
    items: type === 'entries' ? [newEntry()] : []
  }, extra);
}

/* ---------- Saving and loading ---------- */

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ resume, letter }));
  } catch (err) { /* storage can be blocked, the app still works */ }
}

// Returns true if saved data was found
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved || !saved.resume || !Array.isArray(saved.resume.sections)) return false;
    resume = Object.assign(emptyResume(), saved.resume);
    letter = Object.assign(emptyLetter(), saved.letter);
    return true;
  } catch (err) {
    return false;
  }
}

/* ==========================================================================
   Resume preview
   ========================================================================== */

function sectionBodyHtml(section) {
  if (section.type === 'text') {
    return section.text.trim() ? `<p>${esc(section.text)}</p>` : '';
  }

  if (section.type === 'list') {
    const lines = splitLines(section.text);
    if (!lines.length) return '';
    return `<ul class="r-bullets">${lines.map(line => `<li>${esc(line)}</li>`).join('')}</ul>`;
  }

  if (section.type === 'skills') {
    const lines = splitLines(section.text);
    if (!lines.length) return '';
    const rows = lines.map(line => {
      const colon = line.indexOf(':');
      if (colon === -1) return `<div>${esc(line)}</div>`;
      return `<div><b>${esc(line.slice(0, colon))}:</b> ${esc(line.slice(colon + 1).trim())}</div>`;
    });
    return `<div class="r-skills">${rows.join('')}</div>`;
  }

  // entries
  return section.items.map(entry => {
    if (!entry.title && !entry.subtitle && !entry.bullets) return '';
    const bullets = splitLines(entry.bullets);
    const link = entry.url
      ? `<a class="r-link" href="${esc(fullUrl(entry.url))}" target="_blank" rel="noopener">link</a>`
      : '';
    const place = entry.location ? ' · ' + esc(entry.location) : '';
    return `
      <div class="r-entry">
        <div class="r-row">
          <div><b>${esc(entry.title)}</b>${link}</div>
          <span class="r-date">${esc(entry.dates)}</span>
        </div>
        <div class="r-sub">${esc(entry.subtitle)}${place}</div>
        ${bullets.length ? `<ul>${bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
      </div>`;
  }).join('');
}

function sectionHtml(section) {
  const body = sectionBodyHtml(section);
  if (!body) return '';
  return `<div class="r-section"><div class="r-heading">${esc(section.title)}</div>${body}</div>`;
}

function contactParts(info) {
  const parts = [info.email, info.phone, info.location].filter(Boolean).map(esc);
  if (info.link) {
    parts.push(`<a href="${esc(fullUrl(info.link))}" target="_blank" rel="noopener">${esc(info.link)}</a>`);
  }
  return parts;
}

const SEPARATOR = '&nbsp;&nbsp;•&nbsp;&nbsp;';

function renderResume() {
  const page = $('resumePage');
  const info = resume.personal;
  const name = esc(info.name) || 'Your Name';
  const contact = contactParts(info).join(SEPARATOR);

  // Sections that go in the narrow column of the sidebar / split layouts
  const isShort = section => section.type === 'skills' || section.type === 'list';
  const shortSections = resume.sections.filter(isShort).map(sectionHtml).join('');
  const longSections = resume.sections.filter(s => !isShort(s)).map(sectionHtml).join('');
  const allSections = resume.sections.map(sectionHtml).join('');

  const header = align => `
    <div class="r-head" style="text-align:${align}">
      <h1 class="r-name">${name}</h1>
      <div class="r-title">${esc(info.title)}</div>
      <div class="r-contact">${contact}</div>
    </div>`;

  let html;
  switch (resume.template) {
    case 'sidebar':
      html = `
        <div class="flex" style="min-height:${PAGE_HEIGHT}px">
          <div class="r-side">
            <h1 class="r-name">${name}</h1>
            <div class="r-title">${esc(info.title)}</div>
            <div class="r-contact">${contactParts(info).map(p => `<div>${p}</div>`).join('')}</div>
            <div style="margin-top:24px">${shortSections}</div>
          </div>
          <div class="r-main">${longSections}</div>
        </div>`;
      break;

    case 'banner':
      html = `
        <div class="r-banner">
          <h1 class="r-name">${name}</h1>
          <div class="r-title">${esc(info.title)}</div>
          <div class="r-contact">${contact}</div>
        </div>
        <div class="r-pad">${allSections}</div>`;
      break;

    case 'split':
      html = `
        <div class="r-pad">
          ${header('left')}
          <div class="flex gap-6">
            <div class="flex-1">${longSections}</div>
            <div class="r-right">${shortSections}</div>
          </div>
        </div>`;
      break;

    default:
      html = `<div class="r-pad">${header(resume.template === 'minimal' ? 'left' : 'center')}${allSections}</div>`;
  }

  page.className = `sheet t-${resume.template}` + (activeDoc === 'resume' ? '' : ' hidden');
  page.style.setProperty('--accent', resume.color);
  page.innerHTML = html;
  fitPreview();
}

/* ==========================================================================
   Cover letter preview
   ========================================================================== */

function renderLetter() {
  const page = $('letterPage');
  const accent = letter.color;
  const name = esc(letter.name) || 'Your Name';
  const contact = contactParts(letter).join(SEPARATOR);

  const bullets = splitLines(letter.bullets);
  const bulletList = bullets.length
    ? `<ul style="list-style:disc;padding-left:20px;margin:14px 0">
        ${bullets.map(b => `<li style="margin-bottom:6px">${esc(b)}</li>`).join('')}
       </ul>`
    : '';

  const paragraph = (text, gap) => text ? `<p style="margin-bottom:${gap}px">${esc(text)}</p>` : '';

  const body = `
    <div class="l-body">
      <div class="flex items-start justify-between" style="margin-bottom:24px;font-size:12px">
        <div>
          ${letter.recipient ? `<div style="font-weight:600;color:#1e293b">${esc(letter.recipient)}</div>` : ''}
          ${letter.company ? `<div style="font-weight:500;color:${accent}">${esc(letter.company)}</div>` : ''}
          ${letter.companyLocation ? `<div>${esc(letter.companyLocation)}</div>` : ''}
        </div>
        <div style="font-weight:500">${esc(letter.date)}</div>
      </div>

      ${letter.subject ? `
        <div style="margin-bottom:20px;padding-bottom:8px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#0f172a">
          Subject: <span style="color:${accent}">${esc(letter.subject)}</span>
        </div>` : ''}

      <div style="margin-bottom:12px;font-weight:600;color:#0f172a">${esc(letter.salutation)}</div>
      ${paragraph(letter.opening, 14)}
      ${bulletList}
      ${paragraph(letter.body, 14)}
      ${paragraph(letter.closing, 24)}

      <div style="margin-top:24px">
        <div>${esc(letter.signoff)}</div>
        <div class="l-name" style="margin-top:12px;font-size:17px">${name}</div>
        ${letter.title ? `<div style="font-size:11.5px;color:#64748b">${esc(letter.title)}</div>` : ''}
      </div>
    </div>`;

  let html;
  if (letter.template === 'banner') {
    html = `
      <div id="letterContent">
        <div class="l-banner">
          <h1 class="l-name" style="font-size:30px;line-height:1.15">${name}</h1>
          <div style="font-size:13.5px;font-weight:500;opacity:.92">${esc(letter.title)}</div>
          <div style="margin-top:10px;font-size:11.5px;opacity:.92">${contact}</div>
        </div>
        <div style="padding:36px 54px 44px">${body}</div>
      </div>`;
  } else {
    html = `
      <div id="letterContent" style="padding:46px 54px">
        <div style="margin-bottom:24px;padding-bottom:20px;border-bottom:2px solid ${accent}">
          <h1 class="l-name" style="font-size:32px;line-height:1.15">${name}</h1>
          <div style="font-size:13.5px;font-weight:500;color:#475569">${esc(letter.title)}</div>
          <div style="margin-top:8px">${contact}</div>
        </div>
        ${body}
      </div>`;
  }

  const barClass = letter.template === 'accentbar' ? ' l-accentbar' : '';
  page.className = 'sheet' + barClass + (activeDoc === 'letter' ? '' : ' hidden');
  page.style.setProperty('--accent', accent);
  page.innerHTML = html;

  checkLetterFit();
  fitPreview();
}

function checkLetterFit() {
  const content = $('letterContent');
  const status = $('pageStatus');
  if (!content) return;

  const used = Math.round((content.offsetHeight / PAGE_HEIGHT) * 100);
  if (content.offsetHeight > PAGE_HEIGHT - 18) {
    status.textContent = '⚠ Runs past one page, trim a few lines';
    status.className = 'text-[11px] font-semibold text-amber-600';
  } else {
    status.textContent = `✓ Fits on one page (${used}% used)`;
    status.className = 'text-[11px] font-medium text-emerald-600';
  }
}

/* ==========================================================================
   Preview scaling
   Shrinks the A4 sheet so it fits the available space.
   ========================================================================== */

function fitPreview() {
  const pane = $('preview');
  if (pane.offsetParent === null) return; // preview is hidden right now

  const page = activeDoc === 'resume' ? $('resumePage') : $('letterPage');
  const style = getComputedStyle(pane);
  const availableWidth = pane.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const availableHeight = pane.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
  const pageHeight = page.offsetHeight;

  let scale = Math.min(1, availableWidth / PAGE_WIDTH);
  if (window.innerWidth >= 1024) {
    // On desktop the whole page should be visible without scrolling
    scale = Math.min(scale, availableHeight / pageHeight);
  }

  $('scaler').style.transform = `scale(${scale})`;
  $('stage').style.width = PAGE_WIDTH * scale + 'px';
  $('stage').style.height = pageHeight * scale + 'px';
}

/* ==========================================================================
   Editor panels
   ========================================================================== */

function fieldHtml(label, control, wide) {
  return `<div class="${wide ? 'sm:col-span-2' : ''}"><label class="field-label">${label}</label>${control}</div>`;
}

function textInput(value, attrs) {
  return `<input class="field" value="${esc(value)}" ${attrs}>`;
}

function textArea(value, rows, attrs) {
  return `<textarea class="field" rows="${rows}" ${attrs}>${esc(value)}</textarea>`;
}

// Template buttons and colour swatches for one document
function buildStyleControls(doc) {
  const state = docState(doc);
  const templates = doc === 'resume' ? RESUME_TEMPLATES : LETTER_TEMPLATES;

  $(doc + 'Templates').innerHTML = templates.map(([key, label]) =>
    `<button class="chip ${state.template === key ? 'active' : ''}" data-action="template" data-doc="${doc}" data-value="${key}">${label}</button>`
  ).join('');

  const isCustom = !COLORS.includes(state.color.toLowerCase());
  const swatches = COLORS.map(color =>
    `<div class="swatch ${state.color.toLowerCase() === color ? 'active' : ''}" style="background:${color}" data-action="color" data-doc="${doc}" data-value="${color}"></div>`
  ).join('');
  const picker = `
    <label class="swatch swatch-custom ${isCustom ? 'active' : ''}" style="background:${isCustom ? state.color : RAINBOW}" title="Custom colour">
      <input type="color" value="${state.color}" data-custom-color="${doc}">
    </label>`;

  $(doc + 'Colors').innerHTML = swatches + picker;
  $(doc + 'Hex').textContent = state.color;
}

function sectionEditorHtml(section, index) {
  let content;

  if (section.type === 'entries') {
    const entries = section.items.map((entry, j) => {
      const fields = ENTRY_FIELDS.map(([key, label, wide]) => {
        const attrs = `data-section="${index}" data-item="${j}" data-key="${key}"`;
        const control = wide ? textArea(entry[key], 3, attrs) : textInput(entry[key], attrs);
        return fieldHtml(label, control, wide);
      }).join('');

      return `
        <div class="mb-2.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5">
          <div class="grid gap-2 sm:grid-cols-2">${fields}</div>
          <button class="mt-1.5 py-1 text-[11px] font-semibold text-rose-500" data-action="delete-entry" data-section="${index}" data-item="${j}">Remove entry</button>
        </div>`;
    }).join('');

    content = entries + `<button class="btn w-full" data-action="add-entry" data-section="${index}">+ Add entry</button>`;
  } else {
    const hints = {
      skills: 'One per line: Category: Skill 1, Skill 2',
      list: 'One bullet per line',
      text: 'Paragraph text'
    };
    const rows = section.type === 'text' ? 4 : 5;
    content = `<label class="field-label">${hints[section.type]}</label>` +
      textArea(section.text, rows, `data-section="${index}" data-key="text"`);
  }

  return `
    <details open class="rounded-xl border border-slate-200 bg-white">
      <summary class="flex items-center gap-1.5 px-3 py-2.5">
        <input class="field !py-1 font-semibold" value="${esc(section.title)}" data-section="${index}" data-key="title"
               onclick="event.stopPropagation()" title="Rename heading">
        <span class="hidden shrink-0 text-[10px] uppercase text-slate-400 sm:inline">${section.type}</span>
        <button class="btn !px-2 !py-1" data-action="move-up" data-section="${index}">↑</button>
        <button class="btn !px-2 !py-1" data-action="move-down" data-section="${index}">↓</button>
        <button class="btn !px-2 !py-1 text-rose-500" data-action="delete-section" data-section="${index}">✕</button>
      </summary>
      <div class="px-3 pb-3">${content}</div>
    </details>`;
}

function buildResumeEditor() {
  buildStyleControls('resume');

  $('personalFields').innerHTML = PERSONAL_FIELDS.map(([key, label, wide]) =>
    fieldHtml(label, textInput(resume.personal[key], `data-personal="${key}"`), wide)
  ).join('');

  $('sectionList').innerHTML = resume.sections.map(sectionEditorHtml).join('');
}

function buildLetterEditor() {
  buildStyleControls('letter');

  // The inputs are created once; fillLetterInputs() puts the values in
  if ($('letterFields').children.length) return;

  $('letterFields').innerHTML = LETTER_GROUPS.map(group => {
    const fields = group.fields.map(field => {
      const attrs = `data-letter="${field.key}"`;
      const control = field.rows ? textArea('', field.rows, attrs) : textInput('', attrs);
      return fieldHtml(field.label, control, field.wide);
    }).join('');

    return `
      <details open class="rounded-xl border border-slate-200 bg-white">
        <summary class="px-4 py-3 text-sm font-semibold">${group.title}</summary>
        <div class="grid gap-2.5 px-4 pb-4 sm:grid-cols-2">${fields}</div>
      </details>`;
  }).join('');
}

function fillLetterInputs() {
  document.querySelectorAll('[data-letter]').forEach(input => {
    input.value = letter[input.dataset.letter];
  });
}

/* ==========================================================================
   Actions
   ========================================================================== */

function renderDoc(doc) {
  if (doc === 'resume') renderResume(); else renderLetter();
  save();
}

function showDoc(doc) {
  activeDoc = doc;
  const isResume = doc === 'resume';

  document.querySelectorAll('[data-doc].tab').forEach(tab =>
    tab.classList.toggle('active', tab.dataset.doc === doc));

  $('resumeEditor').classList.toggle('hidden', !isResume);
  $('letterEditor').classList.toggle('hidden', isResume);
  $('resumePage').classList.toggle('hidden', !isResume);
  $('letterPage').classList.toggle('hidden', isResume);

  $('pdfButton').textContent = isResume ? 'Download Resume PDF' : 'Save Cover Letter PDF';
  $('mobileTitle').textContent = isResume ? 'Editing Resume' : 'Editing Cover Letter';

  if (!isResume) checkLetterFit();
  fitPreview();
}

function showMobileView(view) {
  mobileView = view;
  document.querySelectorAll('[data-view]').forEach(tab =>
    tab.classList.toggle('active', tab.dataset.view === view));

  // On desktop both panels are always visible (the lg: classes handle that)
  $('editor').classList.toggle('hidden', view !== 'edit');
  $('preview').classList.toggle('hidden', view !== 'preview');

  window.scrollTo(0, 0);
  fitPreview();
}

function loadSample() {
  const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  resume.personal = {
    name: 'Pahlad Kumar Sahani',
    title: 'Full Stack Web Developer',
    email: 'pahladkumarsahani7@gmail.com',
    phone: '+91 95587 71623',
    location: 'Sangli, Maharashtra',
    link: 'github.com/pahlad-sahani'
  };

  resume.sections = [
    newSection('Professional Summary', 'text', {
      text: 'Full Stack Web Developer experienced in building responsive web applications, RESTful APIs and database-driven platforms using PHP, Laravel, JavaScript, ReactJS and MySQL.'
    }),
    newSection('Technical Skills', 'skills', {
      text: [
        'Backend: PHP, Laravel, RESTful APIs, MVC, OOP',
        'Frontend: HTML5, CSS3, JavaScript (ES6+), ReactJS, Tailwind CSS',
        'Database: MySQL, SQL, MongoDB',
        'Tools: Git, GitHub, Composer, Postman, VS Code',
        'Deployment: Hostinger, cPanel, SSL, Domain Configuration'
      ].join('\n')
    }),
    newSection('Experience', 'entries', { items: [
      {
        title: 'Full Stack Developer', subtitle: 'Chaniya Hydrojet Systems', location: 'Maharashtra',
        dates: 'Jun 2024 — Dec 2025', url: 'https://chaniyahydrojet.com',
        bullets: 'Designed, developed and deployed responsive web applications using PHP, MySQL and Tailwind CSS\nBuilt dynamic inquiry workflows, quotation/invoice generation and mobile-first layouts'
      },
      {
        title: 'Web Developer', subtitle: 'CareerNiti', location: 'Maharashtra',
        dates: '2024', url: '',
        bullets: 'Built admissions, student counselling, PDF data extraction and Excel processing modules\nDeveloped admin dashboards and RESTful API integrations with secure PDO/CSRF authentication'
      }
    ] }),
    newSection('Projects', 'entries', { items: [{
      title: 'SpeakEnglish Learning Portal', subtitle: 'PHP, MySQL, JavaScript, Tailwind CSS', location: '',
      dates: '2025', url: 'https://speak-english.great-site.net',
      bullets: 'Interactive English-learning platform for Hindi-speaking learners with structured vocabulary modules'
    }] }),
    newSection('Education', 'entries', { items: [{
      title: 'B.Tech in Computer Science Engineering', subtitle: 'Parul University', location: 'Vadodara, Gujarat',
      dates: '2020 — 2024', url: '', bullets: ''
    }] }),
    newSection('Certifications', 'list', {
      text: 'Full Stack Web Development — Online Certification\nPHP & MySQL Programming — Course Completion\nReactJS Fundamentals — Course Completion'
    })
  ];

  letter = Object.assign(emptyLetter(), {
    color: resume.color,
    name: resume.personal.name,
    title: resume.personal.title,
    email: resume.personal.email,
    phone: resume.personal.phone,
    location: resume.personal.location,
    link: resume.personal.link,
    date: today,
    company: 'Target Technology Company',
    companyLocation: 'Pune, Maharashtra',
    subject: 'Application for Full Stack Web Developer (PHP / Laravel / MySQL / ReactJS)',
    opening: 'I am writing to express my strong interest in the Full Stack Web Developer position at Target Technology Company. With hands-on experience building and deploying database-driven web applications using PHP, Laravel, MySQL, JavaScript, ReactJS and Tailwind CSS, I can take a feature from database design all the way to production.',
    bullets: [
      'Built admissions, student counselling, PDF data extraction and Excel processing modules at CareerNiti using PHP, MySQL, JavaScript and Tailwind CSS.',
      'Developed admin dashboards, RESTful API integrations, booking workflows and automated quotation/invoice generation for business platforms.',
      'Optimised MySQL queries, added secure PDO/CSRF authentication and delivered responsive interfaces for desktop and mobile.',
      'Handled the full production cycle: Hostinger/cPanel, domain routing, SSL setup and Git/GitHub version control.'
    ].join('\n'),
    body: 'I enjoy working where clean MVC structure, fast pages and reliable backend logic directly improve the user experience. Whether it is an API or a responsive interface, I focus on maintainable code that ships on schedule.',
    closing: 'Thank you for considering my application. My resume is attached, and I would welcome the chance to discuss how I can contribute to your engineering team.'
  });

  buildResumeEditor();
  buildLetterEditor();
  fillLetterInputs();
  renderResume();
  renderLetter();
  save();
}

function clearResume() {
  if (!confirm('Clear all resume data?')) return;
  resume.personal = emptyResume().personal;
  resume.sections = [
    newSection('Professional Summary', 'text'),
    newSection('Skills', 'skills'),
    newSection('Experience', 'entries'),
    newSection('Education', 'entries')
  ];
  buildResumeEditor();
  renderDoc('resume');
}

function addSection() {
  const titleInput = $('newTitle');
  const title = titleInput.value.trim() || 'New Section';
  resume.sections.push(newSection(title, $('newType').value));
  titleInput.value = '';

  buildResumeEditor();
  renderDoc('resume');
  $('sectionList').lastElementChild.scrollIntoView({ behavior: 'smooth' });
}

function moveSection(index, direction) {
  const target = index + direction;
  if (target < 0 || target >= resume.sections.length) return;
  const sections = resume.sections;
  [sections[index], sections[target]] = [sections[target], sections[index]];
  buildResumeEditor();
  renderDoc('resume');
}

function syncFromResume() {
  const info = resume.personal;
  ['name', 'title', 'email', 'phone', 'location', 'link'].forEach(key => {
    if (info[key]) letter[key] = info[key];
  });
  letter.color = resume.color;
  buildStyleControls('letter');
  fillLetterInputs();
  renderDoc('letter');
}

function exportPdf() {
  const originalTitle = document.title;
  const name = (activeDoc === 'resume' ? resume.personal.name : letter.name) || 'Document';
  document.title = name.trim().replace(/\s+/g, '_') + (activeDoc === 'resume' ? '_Resume' : '_Cover_Letter');

  window.print();
  document.title = originalTitle;
}

/* ==========================================================================
   Events
   ========================================================================== */

// Typing in any field
document.addEventListener('input', event => {
  const input = event.target;
  const data = input.dataset;

  if (data.customColor) {
    const doc = data.customColor;
    docState(doc).color = input.value;
    $(doc + 'Hex').textContent = input.value;
    renderDoc(doc);
    return;
  }

  if (data.personal) {
    resume.personal[data.personal] = input.value;
    renderDoc('resume');
    return;
  }

  if (data.section !== undefined) {
    const section = resume.sections[Number(data.section)];
    if (data.item !== undefined) section.items[Number(data.item)][data.key] = input.value;
    else section[data.key] = input.value;
    renderDoc('resume');
    return;
  }

  if (data.letter) {
    letter[data.letter] = input.value;
    renderDoc('letter');
  }
});

// Clicking buttons
document.addEventListener('click', event => {
  const tab = event.target.closest('.tab');
  if (tab && tab.dataset.doc) return showDoc(tab.dataset.doc);
  if (tab && tab.dataset.view) return showMobileView(tab.dataset.view);

  const button = event.target.closest('[data-action]');
  if (!button) return;

  const data = button.dataset;
  const section = Number(data.section);

  switch (data.action) {
    case 'template':
      docState(data.doc).template = data.value;
      buildStyleControls(data.doc);
      renderDoc(data.doc);
      break;
    case 'color':
      docState(data.doc).color = data.value;
      buildStyleControls(data.doc);
      renderDoc(data.doc);
      break;
    case 'sample':        loadSample(); break;
    case 'clear':         clearResume(); break;
    case 'sync':          syncFromResume(); break;
    case 'add-section':   addSection(); break;
    case 'move-up':       moveSection(section, -1); break;
    case 'move-down':     moveSection(section, 1); break;
    case 'delete-section':
      if (!confirm('Delete this section?')) return;
      resume.sections.splice(section, 1);
      buildResumeEditor();
      renderDoc('resume');
      break;
    case 'add-entry':
      resume.sections[section].items.push(newEntry());
      buildResumeEditor();
      renderDoc('resume');
      break;
    case 'delete-entry':
      resume.sections[section].items.splice(Number(data.item), 1);
      buildResumeEditor();
      renderDoc('resume');
      break;
  }
});

$('pdfButton').addEventListener('click', exportPdf);

window.addEventListener('resize', () => {
  showMobileView(mobileView);
});
window.addEventListener('load', fitPreview);
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => { renderLetter(); fitPreview(); });
}

/* ==========================================================================
   Start
   ========================================================================== */

const hadSavedData = load();

buildResumeEditor();
buildLetterEditor();
fillLetterInputs();

if (hadSavedData) {
  renderResume();
  renderLetter();
} else {
  loadSample();
}

showDoc('resume');
showMobileView('edit');