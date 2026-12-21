import './style.css';

const projects = [
  {
    id: 'mm-channel-hub',
    name: 'MM Channel Hub',
    category: 'bot',
    label: 'Telegram Bot',
    mark: 'MM',
    description: 'A searchable directory of Myanmar Telegram channels and groups, organized by category and region.',
    descriptionMy: 'မြန်မာ Telegram channel နှင့် group များကို အမျိုးအစားအလိုက် ရှာဖွေနိုင်သော directory။',
    url: 'https://mm-channel-hub.vercel.app/app',
  },
  {
    id: 'myanmar-ai-hub',
    name: 'MYANMAR AI HUB',
    category: 'ai',
    label: 'AI Platform',
    mark: 'AI',
    description: 'A suite of AI tools delivered as a Telegram Mini App and web app, with credits and subscriptions.',
    descriptionMy: 'AI tool များကို Telegram Mini App နှင့် Web App အဖြစ် စုစည်းပေးထားသော platform။',
    url: 'https://myanmar-ai-hub-tau.vercel.app',
  },
  {
    id: 'h-premium-store',
    name: 'H-Premium Store',
    category: 'store',
    label: 'Digital Store',
    mark: 'HP',
    description: 'Telegram Premium, Stars, game top-ups and digital products with local payment methods.',
    descriptionMy: 'Telegram Premium၊ Stars နှင့် game top-up များကို ပြည်တွင်းငွေပေးချေမှုဖြင့် ဝယ်ယူနိုင်သော store။',
    url: 'https://h-premium-store.vercel.app',
  },
  {
    id: 'sticker-craft',
    name: 'Sticker Craft',
    category: 'ai',
    label: 'AI Studio',
    mark: 'SC',
    description: 'An AI studio for creating Telegram stickers and GIFs in a range of art styles.',
    descriptionMy: 'AI ဖြင့် Telegram sticker နှင့် GIF များ ဖန်တီးနိုင်သော studio။',
    url: 'https://sticker-craft-amber.vercel.app',
  },
  {
    id: 'ayantan-data-store',
    name: 'အရမ်းတန် Data စတိုး',
    category: 'store',
    label: 'Data Store',
    mark: 'AT',
    description: 'A Telegram store for mobile data packages across Myanmar operators. Opening soon.',
    descriptionMy: 'မြန်မာ operator များ၏ mobile data package များအတွက် Telegram store။ မကြာမီ ဖွင့်လှစ်မည်။',
    url: 'https://ayantan-data-store.vercel.app',
  },
  {
    id: 'myanmar-digital-hub',
    name: 'MYANMAR DIGITAL HUB',
    category: 'channel',
    label: 'Tech Media',
    mark: 'DH',
    description: 'Daily technology coverage in Burmese — IT, AI, crypto and digital tools.',
    descriptionMy: 'IT၊ AI၊ Crypto နှင့် digital နည်းပညာ သတင်းများကို မြန်မာလို နေ့စဉ် တင်ဆက်သော channel။',
    url: 'https://t.me/myanmardigitalsHub',
  },
];

const socials = [
  { name: 'Telegram', handle: '@myanmardigitalsHub', url: 'https://t.me/myanmardigitalsHub' },
  { name: 'Facebook', handle: 'Myanmar Digital Hub', url: 'https://www.facebook.com/MyanmarDigitalHub' },
  { name: 'TikTok', handle: '@myanmardigitalshub', url: 'https://www.tiktok.com/@myanmardigitalshub' },
  { name: 'YouTube', handle: '@myanmardigitalshub', url: 'https://youtube.com/@myanmardigitalshub' },
];

const filters = [
  { id: 'all', label: 'All' },
  { id: 'bot', label: 'Bots' },
  { id: 'ai', label: 'AI' },
  { id: 'store', label: 'Stores' },
  { id: 'channel', label: 'Media' },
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
      `${project.name} ${project.label} ${project.description} ${project.descriptionMy}`
        .toLowerCase()
        .includes(keyword);
    return matchesFilter && matchesQuery;
  });
}

function statusHtml(project) {
  if (statuses === null) {
    return '<span class="status checking"><i></i>Checking</span>';
  }
  const up = statuses[project.id];
  if (up === undefined) return '';
  return up
    ? '<span class="status up"><i></i>Live</span>'
    : '<span class="status down"><i></i>Offline</span>';
}

function liveCount() {
  if (statuses === null) return '—';
  return `${projects.filter((p) => statuses[p.id]).length} / ${projects.length}`;
}

function render() {
  const list = visibleProjects();

  app.innerHTML = `
    <main class="shell">
      <header class="topbar">
        <a class="brand" href="#" aria-label="Player5 Studio">
          <span class="brand-mark">P5</span>
          <span class="brand-text"><strong>Player5 Studio</strong><small>Digital products, Myanmar</small></span>
        </a>
        <a class="top-contact" href="https://t.me/player00h" target="_blank" rel="noreferrer">Contact</a>
      </header>

      <section class="hero">
        <p class="eyebrow">Portfolio</p>
        <h1>Telegram bots, AI tools<br />and digital stores.</h1>
        <p class="lede">Built and operated end to end — product, engineering and day-to-day operations for a Myanmar audience.</p>
        <p class="lede-my">Telegram bot၊ AI tool နှင့် digital store များကို အစအဆုံး တည်ဆောက်၍ လည်ပတ်နေပါသည်။</p>
        <div class="stats">
          <div class="stat"><strong>${projects.length}</strong><span>Projects</span></div>
          <div class="stat"><strong>${liveCount()}</strong><span>Live now</span></div>
          <div class="stat"><strong>4</strong><span>Platforms</span></div>
          ${installPrompt ? '<button type="button" id="install" class="install">Install app</button>' : ''}
        </div>
      </section>

      <section class="work" aria-label="Projects">
        <div class="work-head">
          <h2>Selected work</h2>
          <label class="search">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-3.8-3.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
            <input id="search" type="search" placeholder="Search projects" value="${query.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}" />
          </label>
        </div>

        <nav class="filters" aria-label="Filter by category">
          ${filters
            .map(
              (filter) => `
                <button type="button" data-filter="${filter.id}" class="${activeFilter === filter.id ? 'active' : ''}">
                  ${filter.label}
                </button>`,
            )
            .join('')}
        </nav>

        <div class="grid" aria-live="polite">
          ${
            list.length
              ? list
                  .map(
                    (project) => `
                      <a class="card" href="${project.url}" target="_blank" rel="noreferrer">
                        <span class="card-top">
                          <span class="mark" aria-hidden="true">${project.mark}</span>
                          ${statusHtml(project)}
                        </span>
                        <span class="card-name">${project.name}</span>
                        <span class="card-desc">${project.description}</span>
                        <span class="card-desc-my">${project.descriptionMy}</span>
                        <span class="card-foot">
                          <span class="label">${project.label}</span>
                          <span class="open">Open <span aria-hidden="true">↗</span></span>
                        </span>
                      </a>`,
                  )
                  .join('')
              : '<p class="empty">No projects match your search.</p>'
          }
        </div>
      </section>

      <section class="media">
        <div class="section-head">
          <h2>MYANMAR DIGITAL HUB</h2>
          <p>Technology media in Burmese, published daily across four platforms.</p>
        </div>
        <div class="social-grid">
          ${socials
            .map(
              (social) => `
                <a class="social" href="${social.url}" target="_blank" rel="noreferrer">
                  <span class="social-main"><strong>${social.name}</strong><small>${social.handle}</small></span>
                  <span class="social-go" aria-hidden="true">↗</span>
                </a>`,
            )
            .join('')}
        </div>
      </section>

      <section class="contact">
        <div>
          <h2>Work with the studio</h2>
          <p>For projects, partnerships and product enquiries, message on Telegram.</p>
          <p class="contact-my">အလုပ်၊ project နှင့် ပူးပေါင်းဆောင်ရွက်မှုများအတွက် Telegram မှ ဆက်သွယ်နိုင်ပါသည်။</p>
        </div>
        <div class="contact-actions">
          <a class="btn primary" href="https://t.me/player00h" target="_blank" rel="noreferrer">Telegram @player00h</a>
        </div>
      </section>

      <footer>
        <span>Player5 Studio</span>
        <span class="foot-sep" aria-hidden="true"></span>
        <span>Yangon, Myanmar</span>
        <span class="foot-right">© ${new Date().getFullYear()} Player5</span>
      </footer>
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
  // Retry with backoff: a single failed fetch (cold start / flaky mobile
  // network) must not mark every project Offline. "Checking" stays up
  // (statuses === null) until an attempt succeeds or all retries fail.
  const delays = [0, 2000, 5000];
  for (const delay of delays) {
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    try {
      const response = await fetch(`/api/status?t=${Date.now()}`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`status ${response.status}`);
      const data = await response.json();
      if (!data.projects || !Object.keys(data.projects).length) {
        throw new Error('empty status payload');
      }
      statuses = data.projects;
      render();
      return;
    } catch {
      // fall through to next retry, still showing "Checking"
    }
  }
  statuses = Object.fromEntries(projects.map((project) => [project.id, false]));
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
