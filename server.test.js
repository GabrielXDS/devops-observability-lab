const {test} = require('node:test');
const assert = require('node:assert/strict');
const {createServer} = require('./server');
test('health, unknown route and metrics', async (t) => {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port;
  assert.equal((await fetch(base + '/healthz')).status, 200);
  assert.equal((await fetch(base + '/missing')).status, 404);
  assert.match(await (await fetch(base + '/metrics')).text(), /lab_http_requests_total 2/);
});
