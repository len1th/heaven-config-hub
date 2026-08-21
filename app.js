const grid = document.querySelector('#config-grid');
const search = document.querySelector('#search');
const count = document.querySelector('#result-count');
const empty = document.querySelector('#empty');
const toast = document.querySelector('#toast');
const filters = [...document.querySelectorAll('.filter')];

let catalog = [];
let activeFilter = 'all';
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

async function copyConfig(item) {
  const response = await fetch(item.file, { cache: 'no-store' });
  if (!response.ok) throw new Error('Config indirilemedi');
  const config = await response.json();
  const text = JSON.stringify(config, null, 2);
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }
  showToast(`${item.name} panoya kopyalandı`);
}

function addPills(container, values, className) {
  values.forEach((value) => {
    const pill = document.createElement('span');
    pill.className = className;
    pill.textContent = value;
    container.append(pill);
  });
}

function createCard(item) {
  const card = document.createElement('article');
  card.className = 'card';

  const top = document.createElement('div');
  top.className = 'card-top';
  const identity = document.createElement('div');
  const title = document.createElement('h2');
  title.textContent = item.name;
  const author = document.createElement('p');
  author.className = 'author';
  author.textContent = `@${item.author}`;
  const version = document.createElement('span');
  version.className = 'version';
  version.textContent = `v${item.client_version}+`;
  identity.append(title, author);
  top.append(identity, version);

  const description = document.createElement('p');
  description.className = 'description';
  description.textContent = item.description;

  const tags = document.createElement('div');
  tags.className = 'tags';
  addPills(tags, item.tags, 'tag');
  const features = document.createElement('div');
  features.className = 'features';
  addPills(features, item.features, 'feature');

  const actions = document.createElement('div');
  actions.className = 'card-actions';
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.textContent = "Config'i Kopyala";
  copy.addEventListener('click', () => copyConfig(item).catch(() => showToast('Config kopyalanamadı')));
  const download = document.createElement('a');
  download.href = item.file;
  download.download = '';
  download.textContent = 'İndir';
  actions.append(copy, download);

  card.append(top, description, tags, features, actions);
  return card;
}

function render() {
  const query = search.value.trim().toLocaleLowerCase('tr');
  const visible = catalog.filter((item) => {
    const matchesFilter = activeFilter === 'all' || item.tags.includes(activeFilter);
    const haystack = [item.name, item.author, item.description, ...item.tags, ...item.features]
      .join(' ').toLocaleLowerCase('tr');
    return matchesFilter && haystack.includes(query);
  });

  grid.replaceChildren(...visible.map(createCard));
  count.textContent = `${visible.length} / ${catalog.length} config gösteriliyor`;
  empty.hidden = visible.length !== 0;
}

filters.forEach((button) => button.addEventListener('click', () => {
  filters.forEach((item) => item.classList.remove('active'));
  button.classList.add('active');
  activeFilter = button.dataset.filter;
  render();
}));
search.addEventListener('input', render);

fetch('configs/index.json', { cache: 'no-store' })
  .then((response) => {
    if (!response.ok) throw new Error('Catalog unavailable');
    return response.json();
  })
  .then((data) => {
    catalog = data.configs;
    render();
  })
  .catch(() => {
    count.textContent = 'Config listesi yüklenemedi.';
    empty.hidden = false;
  });
