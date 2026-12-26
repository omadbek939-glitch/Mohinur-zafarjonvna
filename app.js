const $ = (selector, root = document) => root.querySelector(selector);
const cardsRoot = $('#cards');
const loginDialog = $('#loginDialog');
const courseDialog = $('#courseDialog');
const adminDialog = $('#adminDialog');
let site;
let draft;

const ICONS = {
  telegram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.8 3.2 18.9 20c-.2 1.1-.9 1.4-1.8.9l-5-3.7-2.4 2.3c-.3.3-.6.6-1.2.6l.4-5.1 9.3-8.4c.4-.4-.1-.6-.6-.3L6.1 13.4l-4.9-1.5c-1.1-.3-1.1-1.1.2-1.6L20.5 2.9c.9-.3 1.7.2 1.3.3Z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.8" cy="6.4" r="1.15" fill="currentColor"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13.5a5 5 0 0 0 7.1 0l3-3a5 5 0 0 0-7.1-7.1l-1.7 1.7"/><path d="M14 10.5a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 20.6l1.7-1.7"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h7M8 10h8"/></svg>'
};

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'same-origin',
    cache: 'no-store',
    ...options,
    headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(options.headers || {}) }
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'So‘rov bajarilmadi.');
  return result;
}

function safeUrl(value) {
  try {
    const parsed = new URL(value);
    return ['https:', 'http:'].includes(parsed.protocol) ? parsed.href : '#';
  } catch { return '#'; }
}

function setPath(target, dottedPath, value) {
  const parts = dottedPath.split('.');
  const key = parts.pop();
  const parent = parts.reduce((value, part) => value[part], target);
  parent[key] = value;
}

function addTilt(card) {
  card.addEventListener('pointermove', event => {
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    card.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
    card.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
    card.style.transform = `rotateX(${((.5 - y) * 7).toFixed(2)}deg) rotateY(${((x - .5) * 8).toFixed(2)}deg) translateY(-4px)`;
  });
  card.addEventListener('pointerleave', () => { card.style.transform = ''; });
}

function createCard(item) {
  const card = document.createElement('a');
  card.className = 'card';
  card.href = safeUrl(item.url);
  card.target = '_blank';
  card.rel = 'noopener noreferrer';
  card.style.setProperty('--card-color', item.color);

  const left = document.createElement('span');
  left.className = 'card-left';
  const icon = document.createElement('span');
  icon.className = 'icon-box';
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = ICONS[item.icon] || ICONS.link;
  const copy = document.createElement('span');
  copy.className = 'card-copy';
  const title = document.createElement('span');
  title.className = 'card-title';
  title.textContent = item.title;
  const handle = document.createElement('span');
  handle.className = 'card-sub';
  handle.textContent = item.handle;
  copy.append(title, handle);
  left.append(icon, copy);

  const arrow = document.createElement('span');
  arrow.className = 'card-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '↗';
  card.append(left, arrow);
  addTilt(card);
  return card;
}

function createCourseCard(course) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'card course-card';
  card.style.setProperty('--card-color', '#d59a4a');
  const left = document.createElement('span');
  left.className = 'card-left';
  const icon = document.createElement('span');
  icon.className = 'icon-box';
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = ICONS.book;
  const copy = document.createElement('span');
  copy.className = 'card-copy';
  const title = document.createElement('span');
  title.className = 'card-title';
  title.textContent = course.cardTitle;
  const subtitle = document.createElement('span');
  subtitle.className = 'card-sub';
  subtitle.textContent = course.cardSubtitle;
  copy.append(title, subtitle);
  left.append(icon, copy);
  const arrow = document.createElement('span');
  arrow.className = 'card-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '→';
  card.append(left, arrow);
  card.addEventListener('click', () => openCourse(course));
  addTilt(card);
  return card;
}

function openCourse(course) {
  $('#courseTitle').textContent = course.modalTitle;
  const list = $('#courseList');
  list.replaceChildren(...course.items.map(item => {
    const row = document.createElement('article');
    row.className = 'course-item';
    const top = document.createElement('div');
    top.className = 'course-item-top';
    const copy = document.createElement('div');
    const name = document.createElement('div');
    name.className = 'course-name';
    name.textContent = item.name;
    const description = document.createElement('div');
    description.className = 'course-desc';
    description.textContent = item.description;
    copy.append(name, description);
    const price = document.createElement('div');
    price.className = 'course-price';
    price.textContent = item.price;
    top.append(copy, price);
    row.append(top);
    return row;
  }));
  const cta = $('#courseCta');
  cta.textContent = course.ctaLabel;
  cta.href = safeUrl(course.ctaUrl);
  courseDialog.showModal();
}

function render(data) {
  site = data;
  document.documentElement.style.setProperty('--accent', data.theme.accent);
  document.documentElement.style.setProperty('--accent-alt', data.theme.accentAlt);
  document.documentElement.style.setProperty('--bg', data.theme.background);
  document.documentElement.style.setProperty('--surface', data.theme.surface);
  document.documentElement.style.setProperty('--text', data.theme.text);
  document.documentElement.style.setProperty('--muted', data.theme.muted);
  $('#brand').textContent = data.brand;
  $('#headline').textContent = data.headline;
  $('#subtitle').textContent = data.subtitle;
  $('#footer').textContent = data.footer;
  const image = $('#heroImage');
  const imageShell = $('#heroImageShell');
  if (data.heroImage) {
    image.src = safeUrl(data.heroImage);
    image.alt = data.heroImageAlt || data.brand;
    image.hidden = false;
    imageShell.classList.add('has-image');
  } else {
    image.removeAttribute('src');
    image.hidden = true;
    imageShell.classList.remove('has-image');
  }
  const cards = data.links.filter(link => link.enabled).map(createCard);
  cards.push(createCourseCard(data.course));
  cardsRoot.replaceChildren(...cards);
}

function makeField(labelText, path, value, options = {}) {
  const wrapper = document.createElement('label');
  wrapper.className = `field${options.full ? ' full' : ''}`;
  const caption = document.createElement('span');
  caption.textContent = labelText;
  const control = options.multiline ? document.createElement('textarea') : document.createElement('input');
  if (!options.multiline) control.type = options.type || 'text';
  if (options.maxlength) control.maxLength = options.maxlength;
  control.value = value ?? '';
  control.dataset.path = path;
  control.addEventListener('input', () => setPath(draft, path, control.value));
  wrapper.append(caption, control);
  return wrapper;
}

function makeSelect(labelText, path, value, options) {
  const wrapper = document.createElement('label');
  wrapper.className = 'field';
  const caption = document.createElement('span');
  caption.textContent = labelText;
  const select = document.createElement('select');
  select.dataset.path = path;
  for (const [optionValue, optionLabel] of options) {
    const option = document.createElement('option');
    option.value = optionValue;
    option.textContent = optionLabel;
    select.append(option);
  }
  select.value = value;
  select.addEventListener('change', () => setPath(draft, path, select.value));
  wrapper.append(caption, select);
  return wrapper;
}

function makeSection(parent, titleText) {
  const section = document.createElement('section');
  section.className = 'admin-section';
  const title = document.createElement('h3');
  title.textContent = titleText;
  section.append(title);
  parent.append(section);
  return section;
}

function makeGrid(parent) {
  const grid = document.createElement('div');
  grid.className = 'admin-grid';
  parent.append(grid);
  return grid;
}

function smallButton(label, onClick, danger = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `tiny-button${danger ? ' danger' : ''}`;
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}

function refreshEditor() {
  const root = $('#adminFields');
  root.replaceChildren();
  const profile = makeSection(root, 'Profil va asosiy matnlar');
  const profileGrid = makeGrid(profile);
  profileGrid.append(
    makeField('Yuqori belgi', 'brand', draft.brand, { full: true, maxlength: 80 }),
    makeField('Asosiy sarlavha', 'headline', draft.headline, { maxlength: 100 }),
    makeField('Taglavha', 'subtitle', draft.subtitle, { full: true, maxlength: 200 }),
    makeField('Pastki yozuv', 'footer', draft.footer, { full: true, maxlength: 120 }),
    makeField('Rasm uchun alt matn', 'heroImageAlt', draft.heroImageAlt, { full: true, maxlength: 120 })
  );
  const imageTools = document.createElement('div');
  imageTools.className = 'image-tools';
  const preview = document.createElement('img');
  preview.className = `image-preview${draft.heroImage ? '' : ' empty'}`;
  preview.alt = draft.heroImage ? draft.heroImageAlt : '';
  if (draft.heroImage) preview.src = safeUrl(draft.heroImage);
  else preview.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 80 80%22%3E%3Ctext x=%2250%25%22 y=%2257%25%22 text-anchor=%22middle%22 font-size=%2232%22 fill=%22white%22%3E%2B%3C/text%3E%3C/svg%3E';
  const uploadWrap = document.createElement('label');
  uploadWrap.className = 'field';
  const uploadCaption = document.createElement('span');
  uploadCaption.textContent = 'Profilga rasm qo‘shish (JPG, PNG yoki WebP)';
  const upload = document.createElement('input');
  upload.type = 'file';
  upload.name = 'profile-image';
  upload.accept = 'image/jpeg,image/png,image/webp';
  upload.addEventListener('change', () => uploadImage(upload.files?.[0], preview));
  uploadWrap.append(uploadCaption, upload);
  imageTools.append(preview, uploadWrap);
  profile.append(imageTools);
  if (draft.heroImage) {
    const removeRow = document.createElement('div');
    removeRow.className = 'add-row';
    removeRow.append(smallButton('Rasmni olib tashlash', () => { draft.heroImage = ''; refreshEditor(); }, true));
    profile.append(removeRow);
  }

  const linksSection = makeSection(root, 'Havolalar va ikonlar');
  draft.links.forEach((item, index) => {
    const editor = document.createElement('div');
    editor.className = 'editor-card';
    const top = document.createElement('div');
    top.className = 'editor-top';
    const name = document.createElement('strong');
    name.textContent = item.title || `Havola ${index + 1}`;
    top.append(name, smallButton('O‘chirish', () => { draft.links.splice(index, 1); refreshEditor(); }, true));
    editor.append(top);
    const grid = makeGrid(editor);
    grid.append(
      makeSelect('Ikonka', `links.${index}.icon`, item.icon, [['telegram', 'Telegram'], ['instagram', 'Instagram'], ['link', 'Havola']]),
      makeField('Karta nomi', `links.${index}.title`, item.title, { maxlength: 80 }),
      makeField('Username yoki izoh', `links.${index}.handle`, item.handle, { maxlength: 160 }),
      makeField('URL manzili', `links.${index}.url`, item.url, { type: 'url', full: true, maxlength: 1500 }),
      makeField('Ikonka rangi', `links.${index}.color`, item.color, { type: 'color' })
    );
    const enabled = document.createElement('label');
    enabled.className = 'toggle-row';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = item.enabled;
    checkbox.addEventListener('change', () => setPath(draft, `links.${index}.enabled`, checkbox.checked));
    enabled.append(checkbox, document.createTextNode('Sahifada ko‘rsatish'));
    editor.append(enabled);
    linksSection.append(editor);
  });
  const addLink = document.createElement('div');
  addLink.className = 'add-row';
  addLink.append(smallButton('+ Yangi havola', () => {
    draft.links.push({ id: `link-${crypto.randomUUID()}`, enabled: true, icon: 'link', title: 'Yangi havola', handle: '@username', url: 'https://', color: '#dd5a9a' });
    refreshEditor();
  }));
  linksSection.append(addLink);

  const coursesSection = makeSection(root, 'Kurs kartasi va narxlar');
  const courseGrid = makeGrid(coursesSection);
  courseGrid.append(
    makeField('Kurs kartasi sarlavhasi', 'course.cardTitle', draft.course.cardTitle, { maxlength: 80 }),
    makeField('Kurs kartasi izohi', 'course.cardSubtitle', draft.course.cardSubtitle, { maxlength: 140 }),
    makeField('Kurs oynasi sarlavhasi', 'course.modalTitle', draft.course.modalTitle, { maxlength: 100 }),
    makeField('Ro‘yxatdan o‘tish tugmasi', 'course.ctaLabel', draft.course.ctaLabel, { maxlength: 120 }),
    makeField('Ro‘yxatdan o‘tish havolasi', 'course.ctaUrl', draft.course.ctaUrl, { type: 'url', full: true, maxlength: 1500 })
  );
  draft.course.items.forEach((item, index) => {
    const editor = document.createElement('div');
    editor.className = 'editor-card';
    const top = document.createElement('div');
    top.className = 'editor-top';
    const name = document.createElement('strong');
    name.textContent = item.name || `Kurs ${index + 1}`;
    top.append(name, smallButton('O‘chirish', () => { draft.course.items.splice(index, 1); refreshEditor(); }, true));
    editor.append(top);
    const grid = makeGrid(editor);
    grid.append(
      makeField('Kurs nomi', `course.items.${index}.name`, item.name, { maxlength: 80 }),
      makeField('Narxi', `course.items.${index}.price`, item.price, { maxlength: 80 }),
      makeField('Qisqacha izoh', `course.items.${index}.description`, item.description, { full: true, maxlength: 200 })
    );
    coursesSection.append(editor);
  });
  const addCourse = document.createElement('div');
  addCourse.className = 'add-row';
  addCourse.append(smallButton('+ Yangi kurs', () => {
    draft.course.items.push({ name: 'Yangi kurs', description: 'Kurs haqida qisqacha ma’lumot', price: '0 so‘m' });
    refreshEditor();
  }));
  coursesSection.append(addCourse);

  const themeSection = makeSection(root, '3D dizayn ranglari');
  const themeGrid = makeGrid(themeSection);
  themeGrid.append(
    makeField('Asosiy aksent', 'theme.accent', draft.theme.accent, { type: 'color' }),
    makeField('Ikkinchi aksent', 'theme.accentAlt', draft.theme.accentAlt, { type: 'color' }),
    makeField('Fon', 'theme.background', draft.theme.background, { type: 'color' }),
    makeField('Kartalar foni', 'theme.surface', draft.theme.surface, { type: 'color' }),
    makeField('Asosiy matn', 'theme.text', draft.theme.text, { type: 'color' }),
    makeField('Ikkinchi matn', 'theme.muted', draft.theme.muted, { type: 'color' })
  );
}

async function imageAsDataUrl(file) {
  if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('JPG, PNG yoki WebP rasm tanlang.');
  const bitmap = await createImageBitmap(file);
  const maxSide = 1800;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', .84));
  if (!blob || blob.size > 2_500_000) throw new Error('Rasmni 2.5 MB dan kichik qilish kerak.');
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Rasmni o‘qib bo‘lmadi.'));
    reader.readAsDataURL(blob);
  });
}

async function uploadImage(file, preview) {
  if (!file) return;
  const status = $('#saveStatus');
  status.className = 'status';
  status.textContent = 'Rasm yuklanmoqda…';
  try {
    const dataUrl = await imageAsDataUrl(file);
    const result = await api('/api/image', { method: 'POST', body: JSON.stringify({ dataUrl }) });
    draft.heroImage = result.url;
    preview.src = result.url;
    preview.alt = draft.heroImageAlt || draft.brand;
    preview.classList.remove('empty');
    render({ ...site, heroImage: result.url, heroImageAlt: draft.heroImageAlt || draft.brand });
    status.className = 'status ok';
    status.textContent = 'Rasm yuklandi. Saqlashni bosing.';
  } catch (error) {
    status.className = 'status error';
    status.textContent = error.message;
  }
}

async function openAdmin() {
  try {
    const session = await api('/api/session');
    if (session.authenticated) {
      draft = structuredClone(site);
      refreshEditor();
      adminDialog.showModal();
    } else loginDialog.showModal();
  } catch {
    alert('Admin API javob bermadi. Vercel Function sozlamalarini tekshiring.');
  }
}

$('#openAdmin').addEventListener('click', openAdmin);

$('#loginForm').addEventListener('submit', async event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const status = $('#loginStatus');
  status.className = 'status';
  status.textContent = 'Tekshirilmoqda…';
  try {
    await api('/api/login', { method: 'POST', body: JSON.stringify({ username: form.get('username'), password: form.get('password') }) });
    event.currentTarget.reset();
    event.currentTarget.elements.username.value = 'Mohinur';
    loginDialog.close();
    draft = structuredClone(site);
    refreshEditor();
    adminDialog.showModal();
  } catch (error) {
    status.className = 'status error';
    status.textContent = error.message;
  }
});

$('#settingsForm').addEventListener('submit', async event => {
  event.preventDefault();
  const status = $('#saveStatus');
  status.className = 'status';
  status.textContent = 'Saqlanmoqda…';
  try {
    const result = await api('/api/site', { method: 'PUT', body: JSON.stringify(draft) });
    render(result.site);
    draft = structuredClone(result.site);
    refreshEditor();
    status.className = 'status ok';
    status.textContent = 'Sayt o‘zgarishlari saqlandi.';
  } catch (error) {
    status.className = 'status error';
    status.textContent = error.message;
  }
});

$('#logoutButton').addEventListener('click', async () => {
  try { await api('/api/logout', { method: 'POST', body: '{}' }); }
  finally { adminDialog.close(); }
});

document.querySelectorAll('[data-close]').forEach(button => {
  button.addEventListener('click', () => document.getElementById(button.dataset.close).close());
});
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
});

const canvas = $('#bg-canvas');
const ctx = canvas?.getContext('2d');
let particles = [];
function resizeCanvas() {
  if (!canvas) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
}
function makeParticles() {
  particles = Array.from({ length: 48 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    radius: 1.4 + Math.random() * 4,
    speedX: (Math.random() - .5) * .25,
    speedY: (Math.random() - .5) * .25,
    alpha: .16 + Math.random() * .35
  }));
}
function animate() {
  if (!ctx || !canvas) return;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  for (const particle of particles) {
    particle.x += particle.speedX;
    particle.y += particle.speedY;
    if (particle.x < -10) particle.x = window.innerWidth + 10;
    if (particle.x > window.innerWidth + 10) particle.x = -10;
    if (particle.y < -10) particle.y = window.innerHeight + 10;
    if (particle.y > window.innerHeight + 10) particle.y = -10;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 232, 251, ${particle.alpha})`;
    ctx.fill();
  }
  requestAnimationFrame(animate);
}
resizeCanvas();
makeParticles();
animate();
window.addEventListener('resize', () => { resizeCanvas(); makeParticles(); });

fetch('/default-site.json', { cache: 'no-store' })
  .then(response => { if (!response.ok) throw new Error('Default config missing'); return response.json(); })
  .then(defaultSite => api('/api/site').then(result => render(result.site)).catch(() => render(defaultSite)))
  .catch(() => { $('#headline').textContent = 'MOHINUR ENGLISH'; });


// Xotiralar public sahifada ko‘rsatiladi.
function createMemoryCard(memory) {
  const card = document.createElement('article');
  card.className = 'memory-card';
  const media = document.createElement('div');
  media.className = memory.image ? 'memory-media' : 'memory-media memory-media-empty';
  if (memory.image) {
    const image = document.createElement('img');
    image.src = safeUrl(memory.image);
    image.alt = memory.imageAlt || memory.title;
    image.loading = 'lazy';
    image.decoding = 'async';
    media.append(image);
  } else {
    media.setAttribute('aria-hidden', 'true');
    media.textContent = '✦';
  }
  const copy = document.createElement('div');
  copy.className = 'memory-copy';
  const title = document.createElement('h3');
  title.className = 'memory-title';
  title.textContent = memory.title;
  const body = document.createElement('p');
  body.className = 'memory-text';
  body.textContent = memory.body;
  copy.append(title, body);
  card.append(media, copy);
  addTilt(card);
  return card;
}

const renderWithMemories = render;
render = function(data) {
  renderWithMemories(data);
  const memories = Array.isArray(data.memories) ? data.memories : [];
  const grid = $('#memoryGrid');
  if (memories.length) grid.replaceChildren(...memories.map(createMemoryCard));
  else {
    const empty = document.createElement('p');
    empty.className = 'memory-empty';
    empty.textContent = 'Qadrli lahzalar shu yerda saqlanadi.';
    grid.replaceChildren(empty);
  }
};

async function uploadMemoryImage(file, memory, preview) {
  if (!file) return;
  const status = $('#saveStatus');
  status.className = 'status';
  status.textContent = 'Xotira rasmi yuklanmoqda…';
  try {
    const dataUrl = await imageAsDataUrl(file);
    const result = await api('/api/image', { method: 'POST', body: JSON.stringify({ dataUrl }) });
    memory.image = result.url;
    if (!memory.imageAlt) memory.imageAlt = memory.title;
    preview.src = result.url;
    preview.alt = memory.imageAlt;
    preview.classList.remove('empty');
    status.className = 'status ok';
    status.textContent = 'Rasm yuklandi. Saqlashni bosing.';
  } catch (error) {
    status.className = 'status error';
    status.textContent = error.message;
  }
}

const refreshEditorWithMemories = refreshEditor;
refreshEditor = function() {
  refreshEditorWithMemories();
  if (!Array.isArray(draft.memories)) draft.memories = [];
  const root = $('#adminFields');
  const section = makeSection(root, 'Xotiralar va rasmlar');
  draft.memories.forEach((memory, index) => {
    const editor = document.createElement('div');
    editor.className = 'editor-card';
    const top = document.createElement('div');
    top.className = 'editor-top';
    const name = document.createElement('strong');
    name.textContent = memory.title || 'Xotira ' + (index + 1);
    top.append(name, smallButton('O‘chirish', () => { draft.memories.splice(index, 1); refreshEditor(); }, true));
    editor.append(top);
    const grid = makeGrid(editor);
    grid.append(
      makeField('Sarlavha', 'memories.' + index + '.title', memory.title, { maxlength: 100 }),
      makeField('Rasm uchun alt matn', 'memories.' + index + '.imageAlt', memory.imageAlt || '', { maxlength: 120 }),
      makeField('Esdalik matni', 'memories.' + index + '.body', memory.body, { multiline: true, full: true, maxlength: 700 })
    );
    const imageTools = document.createElement('div');
    imageTools.className = 'image-tools memory-image-tools';
    const preview = document.createElement('img');
    preview.className = memory.image ? 'image-preview' : 'image-preview empty';
    preview.alt = memory.imageAlt || memory.title || '';
    if (memory.image) preview.src = safeUrl(memory.image);
    else preview.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 80 80%22%3E%3Ctext x=%2250%25%22 y=%2257%25%22 text-anchor=%22middle%22 font-size=%2232%22 fill=%22white%22%3E%2B%3C/text%3E%3C/svg%3E';
    const uploadWrap = document.createElement('label');
    uploadWrap.className = 'field';
    const uploadCaption = document.createElement('span');
    uploadCaption.textContent = 'Xotiraga rasm qo‘shish (JPG, PNG yoki WebP)';
    const upload = document.createElement('input');
    upload.type = 'file';
    upload.accept = 'image/jpeg,image/png,image/webp';
    upload.addEventListener('change', () => uploadMemoryImage(upload.files?.[0], memory, preview));
    uploadWrap.append(uploadCaption, upload);
    imageTools.append(preview, uploadWrap);
    editor.append(imageTools);
    if (memory.image) {
      const removeRow = document.createElement('div');
      removeRow.className = 'add-row';
      removeRow.append(smallButton('Rasmni olib tashlash', () => { memory.image = ''; refreshEditor(); }, true));
      editor.append(removeRow);
    }
    section.append(editor);
  });
  const addRow = document.createElement('div');
  addRow.className = 'add-row';
  addRow.append(smallButton('+ Yangi xotira', () => {
    draft.memories.push({ title: 'Yangi xotira', body: 'Esdalik matnini yozing.', image: '', imageAlt: '' });
    refreshEditor();
  }));
  section.append(addRow);
};
