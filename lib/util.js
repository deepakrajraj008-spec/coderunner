const URL_ = () => process.env.UPSTASH_REDIS_REST_URL;
export const hasRedis = () => !!(URL_() && process.env.UPSTASH_REDIS_REST_TOKEN);

export async function redis(...cmd) {
  const r = await fetch(URL_(), {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}` },
    body: JSON.stringify(cmd),
    signal: AbortSignal.timeout(5000),
  });
  const d = await r.json();
  if (!r.ok || d.error) throw new Error('redis');
  return d.result;
}

// Without Upstash there is no limit; set it up before sharing the site.
export async function allowed(req, name, max) {
  if (!hasRedis()) return true;
  const key = `cr:rl:${name}:${req.headers['x-real-ip'] || 'unknown'}:${Math.floor(Date.now() / 60000)}`;
  const n = await redis('INCR', key);
  if (n === 1) await redis('EXPIRE', key, 60);
  return n <= max;
}

export const LANGS = { c: 'C', cpp: 'C++', python: 'Python', javascript: 'JavaScript', bash: 'Bash script' };
export const valid = (b) =>
  Object.hasOwn(LANGS, b?.language) && typeof b.code === 'string' && b.code.trim() &&
  b.code.length <= 50000 && typeof (b.stdin ?? '') === 'string' && (b.stdin ?? '').length <= 10000;
