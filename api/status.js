const TARGETS = {
  'mm-channel-hub': 'https://mm-channel-hub.onrender.com/health',
  'sticker-craft': 'https://stickercraft-gif-studio.onrender.com/health',
  'h-premium-store': 'https://h-premium-store.onrender.com/api/health',
  'ayantan-data-store': 'https://ayantan-data-store.onrender.com/api/health',
  'myanmar-ai-hub': 'https://myanmar-ai-hub.onrender.com/health',
  'myanmar-digital-hub': 'https://t.me/myanmardigitalsHub',
};

async function check(url) {
  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(20000),
      headers: { 'user-agent': 'hma-studio-web status check' },
    });
    return response.ok;
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  const entries = await Promise.all(
    Object.entries(TARGETS).map(async ([id, url]) => [id, await check(url)]),
  );
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
  res.status(200).json({
    checkedAt: new Date().toISOString(),
    projects: Object.fromEntries(entries),
  });
}
