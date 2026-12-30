import { allowed, valid, LANGS } from '../lib/util.js';

const WANDBOX = 'https://wandbox.org/api';
let compilers;

async function compilerFor(language) {
  if (!compilers) {
    const r = await fetch(`${WANDBOX}/list.json`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error('list');
    compilers = await r.json();
  }
  const all = compilers.filter((c) => c.language === LANGS[language]);
  // prefer a released version over the nightly "head" build
  return (all.find((c) => !c.name.includes('head')) || all[0])?.name;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    if (!valid(req.body)) return res.status(400).json({ error: 'Empty, too large, or unsupported language.' });
    if (!(await allowed(req, 'run', 10))) return res.status(429).json({ error: 'Too many runs. Wait a minute.' });
    const { language, code, stdin = '' } = req.body;
    const compiler = await compilerFor(language);
    if (!compiler) throw new Error('no compiler');
    const r = await fetch(`${WANDBOX}/compile.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ compiler, code, stdin }),
      signal: AbortSignal.timeout(18000),
    });
    if (!r.ok) throw new Error('compile');
    const d = await r.json();
    const output = [d.compiler_error || d.compiler_output, d.program_output, d.program_error, d.signal]
      .filter(Boolean).join('\n');
    res.status(200).json({ output: output.slice(0, 100000), ok: d.status === '0' && !d.signal });
  } catch {
    res.status(502).json({ error: 'The code runner is unavailable or timed out. Try again.' });
  }
}
