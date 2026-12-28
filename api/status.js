// Live-status targets. JSON health endpoints are validated by their payload
// (ok/status field), not just HTTP 200 — SPA fallback pages also return 200
// for unknown paths, which would show a false "up" dot.
const TARGETS = {
  'tips-for-pass': { url: 'https://tipsforpass-mm.vercel.app/api/health', kind: 'json' },
  'mm-channel-hub': { url: 'https://mm-channel-hub.vercel.app/health', kind: 'json' },
  'sticker-craft': { url: 'https://sticker-craft-amber.vercel.app/api/health', kind: 'json' },
  'h-premium-store': { url: 'https://h-premium-store.vercel.app/api/health', kind: 'json' },
  'ayantan-data-store': { url: 'https://ayantan-data-store.vercel.app/api/health', kind: 'json' },
  'myanmar-ai-hub': { url: 'https://myanmar-ai-hub-tau.vercel.app/api/health', kind: 'json' },
  'photomagic-mm': { url: 'https://photomagic-mm.vercel.app/api/health', kind: 'json' },
  'myanmar-digital-hub': { url: 'https://t.me/myanmardigitalsHub', kind: 'telegram', marker: 'MYANMAR DIGITAL HUB' },
};

async function check(target) {
  try {
    const response = await fetch(target.url, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(15000),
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
  // Short edge cache only: a transient false (cold start) must not stick
  // around showing projects Offline after they recover.
  res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate=30');
  // Public read-only status: allow the Eleventy preview / local build to
  // fall back to the production endpoint cross-origin.
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.status(200).json({
    checkedAt: new Date().toISOString(),
    projects: Object.fromEntries(entries),
  });
}
