import { randomBytes } from 'node:crypto';
import { allowed, valid, hasRedis, redis } from '../lib/util.js';

export default async function handler(req, res) {
  if (!hasRedis()) return res.status(503).json({ error: 'Sharing needs Upstash. See the README.' });
  try {
    if (req.method === 'GET') {
      const id = String(req.query.id || '');
      const saved = /^[\w-]{8}$/.test(id) && (await redis('GET', `s:${id}`));
      return saved ? res.status(200).json(JSON.parse(saved)) : res.status(404).json({ error: 'Link not found or expired.' });
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    if (!valid(req.body)) return res.status(400).json({ error: 'Nothing valid to share.' });
    if (!(await allowed(req, 'share', 5))) return res.status(429).json({ error: 'Too many shares. Wait a minute.' });
    const { language, code, stdin = '' } = req.body;
    const id = randomBytes(6).toString('base64url');
    await redis('SET', `s:${id}`, JSON.stringify({ language, code, stdin }), 'EX', 60 * 60 * 24 * 30);
    res.status(200).json({ id });
  } catch {
    res.status(502).json({ error: 'Storage is unavailable.' });
  }
}
