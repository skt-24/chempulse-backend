'use strict';

const ENTITIES = {
  articles: {
    label: 'Articles',
    canDelete: true,
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'status', label: 'Status', type: 'status' },
      { key: 'category.name', label: 'Category' },
      { key: 'updatedAt', label: 'Updated', type: 'date' },
    ],
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'slug', label: 'Slug', type: 'text', hint: 'Leave blank when creating to use the title or name.' },
      { key: 'excerpt', label: 'Excerpt', type: 'textarea', required: true },
      { key: 'content', label: 'Content', type: 'textarea-lg', required: true },
      { key: 'author.name', label: 'Author name', type: 'text', required: true },
      { key: 'author.bio', label: 'Author bio', type: 'textarea' },
      { key: 'author.avatarUrl', label: 'Author avatar', type: 'image', folder: 'avatars' },
      { key: 'category', label: 'Category', type: 'relation', relation: 'categories', required: true },

      { key: 'topics', label: 'Topics', type: 'multi', relation: 'topics', hint: 'Hold Ctrl or Command to select multiple.' },
      { key: 'heroImage.url', label: 'Hero image', type: 'image', folder: 'heroes' },
      { key: 'heroImage.caption', label: 'Hero image caption', type: 'text' },
      { key: 'status', label: 'Status', type: 'select', options: ['draft', 'published', 'archived'], default: 'draft' },
      { key: 'featured', label: 'Featured', type: 'boolean' },
      { key: 'readTimeMinutes', label: 'Read time (minutes)', type: 'number', default: 3 },
    ],
  },

  categories: {
    label: 'Categories',
    canDelete: false,
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'slug', label: 'Slug', type: 'mono' },
      { key: 'active', label: 'Active', type: 'bool' },
      { key: 'featured', label: 'Featured', type: 'bool' },
    ],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'slug', label: 'Slug', type: 'text', hint: 'Leave blank when creating to use the title or name.' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'icon.name', label: 'Icon name', type: 'text', default: 'flask' },
      { key: 'icon.url', label: 'Icon image', type: 'image', folder: 'categories' },
      { key: 'displayOrder', label: 'Display order', type: 'number', default: 0 },
      { key: 'active', label: 'Active', type: 'boolean', default: true },
      { key: 'featured', label: 'Featured', type: 'boolean' },
    ],
  },

  molecules: {
    label: 'Molecules',
    canDelete: false,
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'formula', label: 'Formula', type: 'mono' },
      { key: 'molarMass', label: 'Molar mass' },
      { key: 'updatedAt', label: 'Updated', type: 'date' },
    ],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'slug', label: 'Slug', type: 'text', hint: 'Leave blank when creating to use the title or name.' },
      { key: 'formula', label: 'Chemical formula', type: 'text', required: true },
      { key: 'molarMass', label: 'Molar mass (g/mol)', type: 'number', required: true },
      { key: 'description', label: 'Description', type: 'textarea-lg', required: true },
      { key: 'structureImage.url', label: 'Structure image', type: 'image', folder: 'molecules' },
      { key: 'structureImage.alt', label: 'Structure image alt text', type: 'text' },
      { key: 'commonUses', label: 'Common uses (one per line)', type: 'stringArray' },
      { key: 'properties.density', label: 'Density', type: 'text' },
      { key: 'properties.meltingPoint', label: 'Melting point', type: 'text' },
      { key: 'properties.boilingPoint', label: 'Boiling point', type: 'text' },
      { key: 'properties.appearance', label: 'Appearance', type: 'text' },
      { key: 'safetyNotes', label: 'Safety notes', type: 'textarea' },
      { key: 'featuredDate', label: 'Molecule of the day date (UTC)', type: 'date' },
    ],
  },

  topics: {
    label: 'Topics',
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'slug', label: 'Slug', type: 'text', hint: 'Leave blank when creating to use the title or name.' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'trendingScore', label: 'Trending score', type: 'number', default: 0 },
      { key: 'isTrending', label: 'Trending', type: 'boolean' },
      { key: 'active', label: 'Active', type: 'boolean', default: true },
    ],
  },

  quizzes: {
    label: 'Quizzes',
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'category', label: 'Category', type: 'relation', relation: 'categories' },

      { key: 'topic', label: 'Topic', type: 'relation', relation: 'topics' },
      { key: 'difficulty', label: 'Difficulty', type: 'select', options: ['easy', 'medium', 'hard'], default: 'medium' },
      { key: 'dateIndex', label: 'Assigned date (UTC)', type: 'date' },
      { key: 'active', label: 'Active', type: 'boolean', hint: 'Active quizzes can appear in the app.' },
      { key: 'questions', label: 'Questions', type: 'questions', required: true },
    ],
  },
};

const $ = id => document.getElementById(id);
const drawer = $('drawer');
const content = $('content');
const auth = { accessToken: null, refreshToken: null };
let renewal;

async function request(path, method = 'GET', body, token) {
  const headers = {};
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
  const res = await fetch(path, { method, headers, cache: 'no-store',
    body: body instanceof FormData ? body : body && JSON.stringify(body) });
  const result = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(result.error?.details?.join(' · ') || result.error?.message || 'Request failed (' + res.status + ').');
    error.status = res.status;
    throw error;
  }
  return result.data;
}

async function api(path, method = 'GET', body) {
  const token = auth.accessToken;
  try {
    return await request(path, method, body, token);
  } catch (error) {
    if (error.status !== 401 || !auth.refreshToken) throw error;
    if (token === auth.accessToken && !renewal) {
      const current = auth.refreshToken;
      renewal = request('/api/auth/refresh', 'POST', { refreshToken: current }).then(data => {
        if (current === auth.refreshToken) Object.assign(auth, data);
        else request('/api/auth/logout', 'POST', { refreshToken: data.refreshToken }).catch(() => {});
      }).finally(() => { renewal = null; });
    }
    try { await renewal; } catch (failure) { signOut(); throw failure; }
    if (!auth.accessToken) throw new Error('Sign in again to continue.');
    return request(path, method, body, auth.accessToken);
  }
}

function signOut() {
  if (auth.refreshToken) request('/api/auth/logout', 'POST', { refreshToken: auth.refreshToken }).catch(() => {});
  Object.assign(auth, { accessToken: null, refreshToken: null, user: null });
  drawer.close();
  content.replaceChildren();
  $('drawer-body').replaceChildren();
  $('login-view').classList.remove('hidden');
  $('app-view').classList.add('hidden');
}

$('login-form').addEventListener('submit', async event => {
  event.preventDefault();
  const submit = event.currentTarget.querySelector('button');
  const message = $('login-error');
  message.classList.add('hidden');
  submit.disabled = true;
  try {
    const data = await request('/api/auth/login', 'POST', {
      email: $('login-email').value.trim(), password: $('login-password').value
    });
    if (!data.user.roles.includes('admin')) {
      request('/api/auth/logout', 'POST', { refreshToken: data.refreshToken }).catch(() => {});
      throw new Error('This account needs ChemsIQ administrator access.');
    }
    Object.assign(auth, data);
    $('user-name').textContent = data.user.name;
    $('login-view').classList.add('hidden');
    $('app-view').classList.remove('hidden');
    render();
  } catch (error) {
    message.textContent = error.message;
    message.classList.remove('hidden');
  } finally {
    $('login-password').value = '';
    submit.disabled = false;
  }
});
$('logout-btn').addEventListener('click', signOut);
$('drawer-close').addEventListener('click', () => drawer.close());

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

const pathValue = (record, path) => path.split('.').reduce((value, key) => value?.[key], record);
const endpoint = (name, id) => '/api/admin/' + name + (id ? '/' + encodeURIComponent(id) : '');
const control = (text, attrs, style = 'secondary') => '<button type="button" class="btn btn-' + style + '" ' + attrs + '>' + text + '</button>';
const field = (key, label, type = 'text', extra = {}) => ({ key, label, type, ...extra });
const required = { required: true };
const column = (key, label, type) => ({ key, label, type });

Object.assign(ENTITIES, {
  hubs: {
    label: 'Category hubs', singular: 'category hub',
    columns: [column('heroTitle', 'Title'), column('category.name', 'Category'), column('updatedAt', 'Updated', 'date')],
    fields: [
      field('category', 'Category', 'relation', { relation: 'categories', ...required }),
      field('heroTitle', 'Hero title', 'text', required), field('heroDescription', 'Hero description', 'textarea', required),
      field('heroImageUrl', 'Hero image', 'image', { folder: 'categories' }),
      field('statistics', 'Statistics', 'repeat', { children: [
        field('label', 'Label', 'text', required), field('value', 'Value', 'text', required), field('unit', 'Unit'), field('description', 'Description')
      ] }),
      field('subtopics', 'Subtopics', 'repeat', { children: [
        field('name', 'Name', 'text', required), field('slug', 'URL slug', 'text', required), field('description', 'Description'), field('icon', 'Icon')
      ] }),
      field('featuredArticles', 'Featured articles', 'multi', { relation: 'articles' })
    ]
  },
  vintage: {
    label: 'Vintage archive', singular: 'archive entry', canDelete: true,
    columns: [column('title', 'Title'), column('category', 'Collection'), column('date', 'Display date'), column('published', 'Published', 'bool')],
    fields: [
      field('title', 'Title', 'text', required), field('slug', 'URL slug'),
      field('description', 'Description', 'textarea', required), field('date', 'Display date', 'text', required),
      field('category', 'Collection', 'select', { options: ['alchemy', 'classic-labs', 'archive-qa'] }),
      field('imageUrl', 'Cover image', 'image'), field('content', 'Content', 'textarea-lg', required),
      field('featured', 'Featured', 'boolean'), field('published', 'Published', 'boolean')
    ]
  },
  media: { label: 'Media library', singular: 'file', readOnly: true, canDelete: true,
    columns: [column('originalName', 'File'), column('folder', 'Folder'), column('sizeBytes', 'Size', 'bytes'), column('createdAt', 'Uploaded', 'date')] },
  users: { label: 'Accounts', readOnly: true,
    columns: [column('name', 'Name'), column('email', 'Email'), column('roles', 'Roles', 'roles'), column('createdAt', 'Joined', 'date')] }
});

ENTITIES.topics.columns = [column('name', 'Name'), column('slug', 'URL slug'), column('active', 'Active', 'bool'), column('isTrending', 'Trending', 'bool')];
ENTITIES.quizzes.columns = [column('title', 'Title'), column('difficulty', 'Difficulty'), column('active', 'Active', 'bool'), column('dateIndex', 'Assigned date', 'utcDate')];
ENTITIES.articles.fields.push(field('canonicalUrl', 'Original source URL'), field('attributionText', 'Attribution'), field('license', 'License'));
ENTITIES.categories.fields.push(field('parentCategory', 'Parent category', 'relation', { relation: 'categories' }));

let toastTimer;
function toast(message, error = false) {
  const node = $('toast');
  node.textContent = message;
  node.classList.toggle('toast-error', error);
  node.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.add('hidden'), 4500);
}

function heading(title, detail = '', action = '') {
  return '<header class="page-header"><div><h1>' + title + '</h1>' + (detail ? '<p>' + detail + '</p>' : '') + '</div>' + action + '</header>';
}

function buttonWithId(id, label, style) {
  return control(label, 'id="' + id + '"', style);
}

const sectionName = entity => entity.singular || entity.label.toLowerCase().replace(/s$/, '').replace(/categorie$/, 'category');

async function render() {
  if (!auth.user) return;
  drawer.close();
  const [route, query] = location.hash.slice(1).split('?');
  const name = Object.hasOwn(ENTITIES, route) || route === 'review' ? route : 'dashboard';
  const params = new URLSearchParams(query);
  document.querySelectorAll('.sidebar-nav a').forEach(link => {
    const active = link.dataset.route === name;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const page = document.createElement('div');
  page.innerHTML = '<p class="spinner-row" role="status">Loading…</p>';
  content.replaceChildren(page);
  try {
    if (name === 'dashboard') await renderDashboard(page);
    else await renderList(page, name, params);
  } catch (error) {
    page.innerHTML = '<p class="banner banner-warn" role="alert">' + escapeHtml(error.message) + '</p>' + buttonWithId('retry', 'Retry');
    page.querySelector('#retry').onclick = render;
  }
}
window.addEventListener('hashchange', render);

async function renderDashboard(page) {
  const { stats } = await api(endpoint('dashboard/stats'));
  const cards = [
    ['Articles', 'articles'], ['Published', 'published', 'articles?status=published'],
    ['Drafts', 'drafts', 'articles?status=draft'], ['Awaiting review', 'pendingReview', 'review'],
    ['Archived', 'archived', 'articles?status=archived'], ['Categories', 'categories'],
    ['Topics', 'topics'], ['Molecules', 'molecules'], ['Quizzes', 'quizzes'],
    ['Archive entries', 'vintage'], ['Media files', 'media'], ['Accounts', 'users']
  ];
  page.innerHTML = heading('Publishing overview', 'Manage what appears in ChemsIQ.', buttonWithId('create', 'New article', 'primary')) +
    '<div class="stats-grid">' + cards.map(([label, key, route]) =>
      '<a class="stat-card" href="#' + (route || key) + '"><span>' + label + '</span><strong>' + Number(stats[key] || 0) + '</strong></a>').join('') + '</div>';
  page.querySelector('#create').onclick = () => openEditor('articles');
}

function formatCell(value, type) {
  if (type === 'status') {
    const label = { published: 'Published', draft: 'Draft', archived: 'Archived' }[value] || '—';
    return '<span class="status-pill status-' + escapeHtml(value) + '">' + label + '</span>';
  }
  if (type === 'bool') return value ? 'Yes' : 'No';
  if (type === 'date') return value ? new Date(value).toLocaleDateString() : '—';
  if (type === 'utcDate') return escapeHtml(value?.slice(0, 10) || '—');
  if (type === 'roles') return escapeHtml(value?.join(', '));
  if (type === 'bytes') return Math.ceil(value / 1024) + ' KB';
  return escapeHtml(value ?? '—');
}

async function renderList(page, name, params) {
  const review = name === 'review';
  const resource = review ? 'articles' : name;
  const entity = ENTITIES[resource];
  const query = new URLSearchParams();
  for (const key of ['q', 'status', 'page']) {
    if (params.has(key)) query.set(key, params.get(key));
  }
  if (review) query.set('status', 'pending_review');
  const { items, pagination } = await api(endpoint(resource) + '?' + query);
  const filter = resource === 'articles' && !review ? '<select id="status-filter" aria-label="Publication status">' +
    ['', 'draft', 'published', 'archived'].map(value => '<option value="' + value + '">' +
      (value ? value[0].toUpperCase() + value.slice(1) : 'All statuses') + '</option>').join('') + '</select>' : '';
  const create = name === 'media' ? 'Upload image' : 'New ' + sectionName(entity);
  const hasActions = name !== 'users';
  const columns = entity.columns.map(col => '<th scope="col">' + col.label + '</th>').join('') + (hasActions ? '<th scope="col">Actions</th>' : '');
  const action = (label, key, item, style) => control(label, 'data-action="' + key + '" data-id="' + escapeHtml(item._id) + '"', style);
  const rows = items.map(item => {
    const cells = entity.columns.map(col => '<td>' + formatCell(pathValue(item, col.key), col.type) + '</td>').join('');
    let buttons = '';
    if (review) buttons = action('Review', 'review', item);
    else if (!entity.readOnly) buttons = action('Edit', 'edit', item);
    if (name === 'articles' && item.ingestionStatus !== 'pending_review') {
      buttons += item.status === 'published' ? action('Unpublish', 'draft', item) : action('Publish', 'published', item);
    }
    if (name === 'media') buttons += action('Copy URL', 'copy', item);
    if (!review && entity.canDelete) buttons += action('Delete', 'delete', item, 'danger');
    return '<tr>' + cells + (hasActions ? '<td class="cell-actions">' + buttons + '</td>' : '') + '</tr>';
  }).join('');
  page.innerHTML = heading(review ? 'Review queue' : entity.label, review ? 'Review imported drafts before they appear in the app.' : '',
    !review && (!entity.readOnly || name === 'media') ? buttonWithId('create', create, 'primary') : '') +
    '<form class="list-tools"><input id="search" type="search" maxlength="100" aria-label="Search" placeholder="Search…" value="' +
    escapeHtml(params.get('q') || '') + '">' + filter + '<button class="btn btn-secondary">Search</button></form>' +
    '<div class="table-card">' + (rows ? '<table><thead><tr>' + columns + '</tr></thead><tbody>' + rows + '</tbody></table>' :
      '<p class="empty-state">No matching records.</p>') + '</div>' +
    (pagination.pages > 1 || pagination.page > 1 ? '<div class="list-pagination">' +
      control('Previous', 'data-page="' + (pagination.page - 1) + '"' + (pagination.page <= 1 ? ' disabled' : '')) + '<span>Page ' +
      pagination.page + ' of ' + pagination.pages + '</span>' +
      control('Next', 'data-page="' + (pagination.page + 1) + '"' + (pagination.page >= pagination.pages ? ' disabled' : '')) + '</div>' : '');
  const createButton = page.querySelector('#create');
  if (createButton) createButton.onclick = name === 'media' ? openMedia : () => openEditor(name);
  const form = page.querySelector('form');
  const select = page.querySelector('#status-filter');
  if (select) {
    select.value = params.get('status') || '';
    select.onchange = () => form.requestSubmit();
  }
  function updatePage(pageNumber) {
    const next = new URLSearchParams();
    const search = page.querySelector('#search').value.trim();
    if (search) next.set('q', search);
    if (select?.value) next.set('status', select.value);
    if (pageNumber > 1) next.set('page', pageNumber);
    const hash = '#' + name + (next.size ? '?' + next : '');
    if (location.hash === hash) render();
    else location.hash = hash;
  }
  form.onsubmit = event => { event.preventDefault(); updatePage(1); };
  for (const button of page.querySelectorAll('[data-page]')) button.onclick = () => updatePage(Number(button.dataset.page));
  for (const button of page.querySelectorAll('[data-action]')) button.onclick = () => runAction(resource, button, items);
}

async function runAction(name, button, items) {
  const { action, id } = button.dataset;
  if (action === 'edit' || action === 'review') return openEditor(name, id, action === 'review');
  if (action === 'copy') {
    const url = imageUrl(items.find(item => item._id === id)?.url);
    if (!url) return toast('This file has no valid link.', true);
    try { await navigator.clipboard.writeText(url); toast('Image URL copied.'); }
    catch { window.prompt('Copy this image URL', url); }
    return;
  }
  const deleting = action === 'delete';
  const message = deleting ? 'Permanently delete this ' + sectionName(ENTITIES[name]) + '?' :
    action === 'published' ? 'Publish this article in ChemsIQ?' : 'Move this article back to drafts?';
  if (!window.confirm(message)) return;
  button.disabled = true;
  try {
    if (deleting) await api(name === 'media' ? '/api/media/' + encodeURIComponent(id) : endpoint(name, id), 'DELETE');
    else await api(endpoint(name, id), 'PATCH', { status: action });
    toast(deleting ? 'Deleted.' : action === 'published' ? 'Article published.' : 'Article moved to drafts.');
    render();
  } catch (error) {
    toast(error.message, true);
    button.disabled = false;
  }
}

async function allItems(name) {
  const items = [];
  for (let page = 1; ; page++) {
    const result = await api(endpoint(name) + '?limit=100&page=' + page);
    items.push(...result.items);
    if (page >= result.pagination.pages) return items;
  }
}

function imageUrl(value) {
  if (!value) return '';
  try {
    const url = new URL(value, location.origin);
    return url.protocol === 'https:' || (url.protocol === 'http:' && url.origin === location.origin) ? url.href : '';
  } catch { return ''; }
}

function upload(file, folder = 'general') {
  const data = new FormData();
  data.append('file', file);
  data.append('folder', folder);
  return api('/api/media/upload', 'POST', data);
}

function openDrawer(title) {
  $('drawer-title').textContent = title;
  const body = document.createElement('div');
  body.innerHTML = '<p class="spinner-row" role="status">Loading…</p>';
  $('drawer-body').replaceChildren(body);
  if (!drawer.open) drawer.showModal();
  return body;
}

let fieldNumber = 0;
function buildField(spec, currentValue, relations, locked = false) {
  const container = document.createElement('div');
  container.className = 'field';
  const value = currentValue ?? spec.default;
  const id = 'editor-field-' + ++fieldNumber;
  const label = '<label for="' + id + '">' + escapeHtml(spec.label) + '</label>';
  const attrs = ' id="' + id + '"' + (spec.required ? ' required' : '') + (locked ? ' disabled' : '');
  const hint = spec.hint ? '<p class="hint">' + escapeHtml(spec.hint) + '</p>' : '';
  const type = spec.type;
  if (type === 'repeat' || type === 'questions') {
    const quiz = type === 'questions';
    const definitions = quiz ? [
      field('questionText', 'Question', 'text', required), field('options', 'Options, one per line', 'stringArray', required),
      field('correctOptionIndex', 'Correct option number (starting at 1)', 'number', { ...required, min: 1, offset: 1, default: 0 }),
      field('explanation', 'Explanation', 'textarea', required)
    ] : spec.children;
    const groups = new Map();
    container.innerHTML = '<fieldset class="field-group"><legend>' + escapeHtml(spec.label) + '</legend><div></div>' + control('Add item', 'data-add') + '</fieldset>';
    const list = container.querySelector('fieldset > div');
    function add(entry = {}) {
      const block = document.createElement('div');
      block.className = 'question-block';
      const fields = definitions.map(def => buildField(def, pathValue(entry, def.key), relations));
      block.append(...fields.map(field => field.container));
      block.insertAdjacentHTML('beforeend', control('Remove', 'data-remove', 'danger'));
      block.querySelector('[data-remove]').onclick = () => { groups.delete(block); block.remove(); };
      groups.set(block, { fields, id: entry._id });
      list.append(block);
    }
    (value || []).forEach(add);
    if (quiz && !groups.size) add();
    container.querySelector('[data-add]').onclick = () => add();
    return { spec, container, read: () => Array.from(groups.values(), group => {
      const data = collect(group.fields);
      if (quiz && group.id) data._id = group.id;
      return data;
    }) };
  }

  if (['relation', 'select', 'multi'].includes(type)) {
    const choices = type === 'select' ? spec.options.map(option => [option, option]) :
      relations[spec.relation].map(item => [item._id, item.name || item.title]);
    const selected = (Array.isArray(value) ? value : [value]).filter(Boolean);
    for (const key of selected) {
      if (!choices.some(option => option[0] === key)) choices.push([key, 'Unavailable (' + key + ')']);
    }
    container.innerHTML = label + '<select' + attrs + (type === 'multi' ? ' multiple size="4"' : '') + '>' +
      (type === 'relation' ? '<option value="">Select…</option>' : '') +
      choices.map(([key, value]) => '<option value="' + escapeHtml(key) + '"' + (selected.includes(key) ? ' selected' : '') +
        '>' + escapeHtml(value) + '</option>').join('') + '</select>' + hint;
  } else if (['textarea', 'textarea-lg', 'stringArray'].includes(type)) {
    container.innerHTML = label + '<textarea' + attrs + ' rows="' + (type === 'textarea-lg' ? 10 : 4) + '">' +
      escapeHtml(Array.isArray(value) ? value.join('\n') : value) + '</textarea>' + hint;
  } else if (type === 'boolean') {
    container.classList.add('field-checkbox');
    container.innerHTML = '<input type="checkbox"' + attrs + (value ? ' checked' : '') + '>' + label;
  } else {
    const inputType = ['number', 'date'].includes(type) ? type : 'text';
    const display = type === 'date' ? value?.slice(0, 10) : type === 'number' && value !== undefined ? Number(value) + (spec.offset || 0) : value;
    const input = '<input type="' + inputType + '"' + attrs + ' value="' + escapeHtml(display) + '"' +
      (type === 'number' ? ' step="' + (spec.offset ? 1 : 'any') + '" min="' + (spec.min ?? 0) + '"' : '') + '>';
    container.innerHTML = label + (type === 'image' ? '<div class="image-field-row">' + input + control('Upload', 'data-upload') +
      '<input type="file" accept="image/jpeg,image/png,image/webp" hidden></div><img class="image-preview" alt="Image preview" hidden><p class="hint" role="status"></p>' : input) + hint;
  }
  const input = container.querySelector('#' + id);
  if (type === 'image') {
    const button = container.querySelector('[data-upload]');
    const file = container.querySelector('[type=file]');
    const preview = container.querySelector('img');
    const message = container.querySelector('[role=status]');
    function showPreview() {
      const url = imageUrl(input.value);
      if (url) preview.src = url;
      else preview.removeAttribute('src');
      preview.hidden = !url;
    }
    showPreview();
    input.onchange = showPreview;
    button.onclick = () => file.click();
    file.onchange = async () => {
      if (!file.files.length) return;
      button.disabled = true;
      message.textContent = 'Uploading…';
      try {
        const { media } = await upload(file.files[0], spec.folder);
        input.value = media.url;
        showPreview();
        message.textContent = 'Image uploaded.';
      } catch (error) { message.textContent = error.message; }
      finally { file.value = ''; button.disabled = false; }
    };
  }
  return { spec, container, read: () => {
    if (type === 'boolean') return input.checked;
    if (type === 'multi') return Array.from(input.selectedOptions, option => option.value);
    if (type === 'stringArray') return input.value.split('\n').map(line => line.trim()).filter(Boolean);
    if (type === 'date' || type === 'relation') return input.value || null;
    if (type === 'number') return input.value ? Number(input.value) - (spec.offset || 0) : undefined;
    return input.value.trim() || (spec.key === 'slug' ? undefined : '');
  } };
}

function collect(fields) {
  const result = {};
  for (const { spec, read } of fields) {
    const value = read();
    if (value === undefined) continue;
    const keys = spec.key.split('.');
    const key = keys.pop();
    const parent = keys.reduce((object, part) => (object[part] ??= {}), result);
    parent[key] = value;
  }
  return result;
}

async function openEditor(name, id, reviewing = false) {
  const entity = ENTITIES[name];
  const body = openDrawer((reviewing ? 'Review ' : id ? 'Edit ' : 'New ') + sectionName(entity));
  try {
    const relationNames = [...new Set(entity.fields.map(field => field.relation).filter(Boolean))];
    const [record, relations] = await Promise.all([
      id ? api(endpoint(name, id)) : null,
      Promise.all(relationNames.map(async name => [name, await allItems(name)])).then(Object.fromEntries)
    ]);
    if (name === 'hubs' && !id) {
      const assigned = new Set((await allItems('hubs')).map(hub => hub.category?._id));
      relations.categories = relations.categories.filter(category => !assigned.has(category._id));
    } else if (name === 'categories' && id) {
      relations.categories = relations.categories.filter(category => category._id !== id);
    }
    if (!drawer.open || !body.isConnected) return;
    const pending = record?.item.ingestionStatus === 'pending_review';
    const fields = entity.fields.map(spec => buildField(spec, pathValue(record?.item, spec.key), relations,
      spec.key === 'status' && pending || name === 'hubs' && Boolean(id) && spec.key === 'category'));
    const reviewButtons = reviewing && pending ? control('Approve and publish', 'data-decision="approve"') + control('Reject', 'data-decision="reject"', 'danger') : '';
    body.innerHTML = '<form><div class="editor-fields"></div><p class="form-error hidden" role="alert"></p><p role="status"></p><div class="form-actions">' +
      '<button class="btn btn-primary">' + (id ? 'Save changes' : 'Create ' + sectionName(entity)) + '</button>' +
      control('Cancel', 'data-cancel') + reviewButtons + '</div></form>';
    const form = body.querySelector('form');
    form.querySelector('.editor-fields').append(...fields.map(field => field.container));
    if (reviewButtons) form.insertAdjacentHTML('afterbegin', '<p class="banner banner-info">Approval publishes the saved version. Save any changes before approving.</p>');
    form.querySelector('[data-cancel]').onclick = () => drawer.close();
    async function submit(task, success, close = true) {
      const message = form.querySelector('[role=alert]');
      const buttons = Array.from(form.querySelectorAll('.form-actions button'));
      buttons.forEach(button => { button.disabled = true; });
      message.classList.add('hidden');
      form.querySelector('[role=status]').textContent = '';
      try {
        await task();
        if (close) { drawer.close(); toast(success); render(); }
        else form.querySelector('[role=status]').textContent = success;
      } catch (error) {
        message.textContent = error.message;
        message.classList.remove('hidden');
        message.scrollIntoView({ block: 'nearest' });
      } finally { buttons.forEach(button => { button.disabled = false; }); }
    }
    form.onsubmit = event => {
      event.preventDefault();
      submit(() => {
        const payload = collect(fields);
        if (pending) delete payload.status;
        return name === 'hubs' ? api(endpoint(name), 'POST', payload) : api(endpoint(name, id), id ? 'PUT' : 'POST', payload);
      }, id ? 'Changes saved.' : 'Created.', !reviewing);
    };
    for (const button of form.querySelectorAll('[data-decision]')) button.onclick = () => {
      const action = button.dataset.decision;
      if (!window.confirm(action === 'approve' ? 'Approve and publish this article?' : 'Reject this article?')) return;
      submit(() => api(endpoint('ingestion/review-queue', id), 'PATCH', { action }),
        action === 'approve' ? 'Article published.' : 'Article rejected.');
    };
  } catch (error) {
    body.innerHTML = '<p class="banner banner-warn" role="alert">' + escapeHtml(error.message) + '</p>';
  }
}

function openMedia() {
  const body = openDrawer('Upload image');
  body.innerHTML = '<form><div class="field"><label for="media-file">JPEG, PNG or WebP image (up to 5 MB)</label>' +
    '<input id="media-file" type="file" accept="image/jpeg,image/png,image/webp" required></div><div class="field"><label for="folder">Folder</label>' +
    '<select id="folder">' + ['general', 'heroes', 'avatars', 'categories', 'molecules'].map(folder => '<option>' + folder + '</option>').join('') +
    '</select></div><p class="form-error hidden" role="alert"></p><button class="btn btn-primary">Upload</button></form>';
  const form = body.querySelector('form');
  form.onsubmit = async event => {
    event.preventDefault();
    const button = form.querySelector('button');
    const message = form.querySelector('[role=alert]');
    button.disabled = true;
    message.classList.add('hidden');
    try {
      await upload($('media-file').files[0], $('folder').value);
      toast('Image uploaded.');
      drawer.close();
      render();
    } catch (error) {
      message.textContent = error.message;
      message.classList.remove('hidden');
    } finally { button.disabled = false; }
  };
}
