import './style.css';

const projects = [
  {
    id: 'mm-channel-hub',
    name: 'MM Channel Hub',
    category: 'bot',
    label: 'Telegram Bot',
    icon: '🧭',
    tone: 'peach',
    description: 'မြန်မာ Telegram channel နှင့် group များကို အမျိုးအစားအလိုက် ရှာနိုင်သော directory။',
    url: 'https://mm-channel-hub.onrender.com/app',
  },
  {
    id: 'sticker-craft',
    name: 'Sticker Craft',
    category: 'ai',
    label: 'AI Studio',
    icon: '🎨',
    tone: 'rose',
    description: 'AI ဖြင့် sticker နှင့် GIF များ ဖန်တီးနိုင်သော studio။',
    url: 'https://stickercraft-gif-studio.onrender.com',
  },
  {
    id: 'h-premium-store',
    name: 'H-Premium Store',
    category: 'store',
    label: 'Digital Store',
    icon: '⭐',
    tone: 'amber',
    description: 'Telegram Premium နှင့် digital product များ ဝယ်ယူနိုင်သော store။',
    url: 'https://h-premium-store.onrender.com',
  },
  {
    id: 'ayantan-data-store',
    name: 'အရမ်းတန် Data စတိုး',
    category: 'store',
    label: 'Data Store',
    icon: '📱',
    tone: 'mint',
    description: 'Mobile data package များအတွက် Telegram store။ မကြာမီ ဖွင့်လှစ်မည်။',
    url: 'https://ayantan-data-store.onrender.com',
  },
  {
    id: 'myanmar-ai-hub',
    name: 'MYANMAR AI HUB',
    category: 'ai',
    label: 'AI Tools',
    icon: '🤖',
    tone: 'sand',
    description: 'AI tool များကို Telegram Mini App နှင့် Web App တွင် စုစည်းထားသော hub။',
    url: 'https://myanmar-ai-hub.onrender.com',
  },
  {
    id: 'myanmar-digital-hub',
    name: 'MYANMAR DIGITAL HUB',
    category: 'channel',
    label: 'Tech Channel',
    icon: '📣',
    tone: 'sky',
    description: 'IT, AI, Crypto နဲ့ digital နည်းပညာ သတင်းများကို မြန်မာလို နေ့တိုင်းတင်သော channel။',
    url: 'https://t.me/myanmardigitalsHub',
  },
];

const socials = [
  { name: 'Telegram Channel', handle: '@myanmardigitalsHub', icon: '✈️', url: 'https://t.me/myanmardigitalsHub' },
  { name: 'Facebook Page', handle: 'Myanmar Digital Hub', icon: '🔵', url: 'https://www.facebook.com/MyanmarDigitalHub' },
  { name: 'TikTok', handle: '@myanmardigitalshub', icon: '🎵', url: 'https://www.tiktok.com/@myanmardigitalshub' },
  { name: 'YouTube', handle: '@myanmardigitalshub', icon: '▶️', url: 'https://youtube.com/@myanmardigitalshub' },
];

const filters = [
  { id: 'all', label: 'အားလုံး' },
  { id: 'bot', label: 'Bot' },
  { id: 'ai', label: 'AI' },
  { id: 'store', label: 'Store' },
  { id: 'channel', label: 'Channel' },
];

let activeFilter = 'all';
let query = '';
let statuses = null; // null = checking, object = { id: true/false }
let installPrompt = null;

const app = document.querySelector('#app');

function visibleProjects() {
  const keyword = query.trim().toLowerCase();
  return projects.filter((project) => {
    const matchesFilter = activeFilter === 'all' || project.category === activeFilter;
    const matchesQuery =
      !keyword ||
      `${project.name} ${project.label} ${project.description}`.toLowerCase().includes(keyword);
    return matchesFilter && matchesQuery;
  });
}

function statusHtml(project) {
  if (statuses === null) {
    return '<span class="status checking"><i></i>စစ်နေတယ်…</span>';
  }
  const up = statuses[project.id];
  if (up === undefined) return '';
  return up
    ? '<span class="status up"><i></i>တက်နေတယ်</span>'
    : '<span class="status down"><i></i>မတက်ဘူး</span>';
}

function render() {
  const list = visibleProjects();

  app.innerHTML = `
    <main class="shell">
      <header class="topbar">
        <div class="brand"><span class="dot"></span><strong>Studio</strong></div>
        <span class="by">by HTET MYET AUNG</span>
      </header>

      <section class="hero">
        <div class="hero-copy">
          <p class="hello">မင်္ဂလာပါ 👋</p>
          <h1>ငါ့ Project တွေ<br />ဒီမှာ အကုန်ရှိတယ်</h1>
          <p class="sub">Bot, AI, Store နဲ့ Channel — ဝင်ချင်တာကို နှိပ်လိုက်ရုံပဲ။</p>
          ${installPrompt ? '<button type="button" id="install" class="install">📲 App အဖြစ် ထည့်ရန်</button>' : ''}
        </div>
        <div class="hero-badge" aria-hidden="true">
          <strong>${projects.length}</strong><span>projects</span>
        </div>
        <span class="blob blob-a" aria-hidden="true"></span>
        <span class="blob blob-b" aria-hidden="true"></span>
      </section>

      <label class="search">
        <span aria-hidden="true">🔍</span>
        <input id="search" type="search" placeholder="Project ရှာရန်…" value="${query.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}" />
      </label>

      <nav class="chips" aria-label="အမျိုးအစား ရွေးရန်">
        ${filters
          .map(
            (filter) => `
              <button type="button" data-filter="${filter.id}" class="${activeFilter === filter.id ? 'active' : ''}">
                ${filter.label}
              </button>`,
          )
          .join('')}
      </nav>

      <section class="bento" aria-live="polite">
        ${
          list.length
            ? list
                .map(
                  (project, index) => `
                    <a class="card tone-${project.tone} ${index === 0 ? 'wide' : ''}" href="${project.url}" target="_blank" rel="noreferrer">
                      <span class="card-top">
                        <span class="icon" aria-hidden="true">${project.icon}</span>
                        <span class="go" aria-hidden="true">↗</span>
                      </span>
                      <span class="card-name">${project.name}</span>
                      <span class="card-desc">${project.description}</span>
                      <span class="card-foot">
                        <span class="label">${project.label}</span>
                        ${statusHtml(project)}
                      </span>
                    </a>`,
                )
                .join('')
            : '<p class="empty">ကိုက်ညီတဲ့ project မတွေ့ဘူး ကွာ။ တခြားစကားလုံးနဲ့ ရှာကြည့်ပါ။</p>'
        }
      </section>

      <section class="socials">
        <h2>📣 MYANMAR DIGITAL HUB ကို Follow လုပ်ရန်</h2>
        <div class="social-grid">
          ${socials
            .map(
              (social) => `
                <a class="social" href="${social.url}" target="_blank" rel="noreferrer">
                  <span class="social-icon" aria-hidden="true">${social.icon}</span>
                  <span class="social-main"><strong>${social.name}</strong><small>${social.handle}</small></span>
                  <span class="social-go" aria-hidden="true">›</span>
                </a>`,
            )
            .join('')}
        </div>
      </section>

      <section class="contact">
        <h2>💬 ဆက်သွယ်ရန်</h2>
        <p>အလုပ်၊ project နဲ့ ပူးပေါင်းဆောင်ရွက်မှုများအတွက် Telegram မှာ စာပို့လို့ရပါတယ်။</p>
        <div class="contact-actions">
          <a class="contact-btn primary" href="https://t.me/player00h" target="_blank" rel="noreferrer">✈️ Telegram @player00h</a>
          <a class="contact-btn" href="https://github.com/htetmyetaung77" target="_blank" rel="noreferrer">🐙 GitHub</a>
        </div>
      </section>

      <footer>Creator by <strong>HTET MYET AUNG</strong> 🧡</footer>
    </main>
  `;

  const search = document.querySelector('#search');
  search.addEventListener('input', (event) => {
    query = event.target.value;
    const cursor = event.target.selectionStart;
    render();
    const nextSearch = document.querySelector('#search');
    nextSearch.focus();
    nextSearch.setSelectionRange(cursor, cursor);
  });

  document.querySelectorAll('[data-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      activeFilter = button.dataset.filter;
      render();
    });
  });

  const installButton = document.querySelector('#install');
  if (installButton) {
    installButton.addEventListener('click', async () => {
      installPrompt.prompt();
      await installPrompt.userChoice;
      installPrompt = null;
      render();
    });
  }
}

async function loadStatuses() {
  try {
    const response = await fetch('/api/status', { cache: 'no-store' });
    if (!response.ok) throw new Error(`status ${response.status}`);
    const data = await response.json();
    statuses = data.projects || {};
  } catch {
    statuses = {};
  }
  render();
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installPrompt = event;
  render();
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

render();
loadStatuses();
