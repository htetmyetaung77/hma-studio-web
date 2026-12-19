// Live-status targets. JSON health endpoints are validated by their payload
// (ok/status field), not just HTTP 200 — SPA fallback pages also return 200
// for unknown paths, which would show a false "up" dot.
const TARGETS = {
  'mm-channel-hub': { url: 'https://mm-channel-hub.onrender.com/health', kind: 'json' },
  'sticker-craft': { url: 'https://stickercraft-gif-studio.onrender.com/api/health', kind: 'json' },
  'h-premium-store': { url: 'https://h-premium-store.onrender.com/api/health', kind: 'json' },
  'ayantan-data-store': { url: 'https://ayantan-data-store.onrender.com/api/health', kind: 'json' },
  'myanmar-ai-hub': { url: 'https://myanmar-ai-hub.onrender.com/api/health', kind: 'json' },
  'myanmar-digital-hub': { url: 'https://t.me/myanmardigitalsHub', kind: 'telegram', marker: 'MYANMAR DIGITAL HUB' },
};

async function check(target) {
  try {
    const response = await fetch(target.url, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(20000),
      headers: { 'user-agent': 'hma-studio-web status check' },
    });
    if (!response.ok) return false;
    if (target.kind === 'json') {
      const data = await response.json().catch(() => null);
      return Boolean(data && (data.ok === true || data.status === 'ok'));
    }
    const text = await response.text();
    return text.includes(target.marker);
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  const entries = await Promise.all(
    Object.entries(TARGETS).map(async ([id, target]) => [id, await check(target)]),
  );
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
  res.status(200).json({
    checkedAt: new Date().toISOString(),
    projects: Object.fromEntries(entries),
  });
}
