import assert from 'node:assert';
import run from './api/run.js';
let sent;
globalThis.fetch = async (url, o) => {
  if (url.endsWith('list.json')) return Response.json([{ language: 'Python', name: 'cpython-head' }, { language: 'Python', name: 'cpython-3.12.7' }]);
  sent = JSON.parse(o.body);
  return Response.json({ status: '0', program_output: '5\n' });
};
const call = async (body, method = 'POST') => {
  const res = { status(c) { this.code = c; return this; }, json(d) { this.data = d; return this; } };
  await run({ method, body, headers: {} }, res);
  return res;
};
const ok = await call({ language: 'python', code: 'print(5)' });
assert.deepEqual(ok.data, { output: '5\n', ok: true });
assert.equal(sent.compiler, 'cpython-3.12.7');
assert.equal((await call({ language: 'toString', code: 'x' })).code, 400);
assert.equal((await call({ language: 'python', code: 'x'.repeat(50001) })).code, 400);
assert.equal((await call(null, 'GET')).code, 405);
console.log('all tests passed');
