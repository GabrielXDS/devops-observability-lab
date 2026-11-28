const http = require('node:http');
const { performance } = require('node:perf_hooks');

function createServer() {
  let requests = 0;
  let failures = 0;
  let duration = 0;
  return http.createServer((req, res) => {
    const start = performance.now();
    const path = new URL(req.url, 'http://localhost').pathname;
    if (path === '/metrics') {
      res.setHeader('Content-Type', 'text/plain; version=0.0.4');
      return res.end([
        '# TYPE lab_http_requests_total counter',
        'lab_http_requests_total ' + requests,
        '# TYPE lab_http_errors_total counter',
        'lab_http_errors_total ' + failures,
        '# TYPE lab_http_duration_seconds summary',
        'lab_http_duration_seconds_sum ' + duration,
        'lab_http_duration_seconds_count ' + requests,
        ''
      ].join('\n'));
    }
    const status = path === '/healthz' || path === '/' ? 200 : path === '/demo-error' && process.env.ENABLE_DEMO_ERROR === 'true' ? 503 : 404;
    requests++;
    if (status >= 500) failures++;
    duration += (performance.now() - start) / 1000;
    res.writeHead(status, {'Content-Type': 'application/json'});
    res.end(JSON.stringify({status: status === 200 ? 'ok' : 'error'}));
  });
}
if (require.main === module) {
  const server = createServer();
  server.listen(8080, '0.0.0.0');
  process.on('SIGTERM', () => server.close(() => process.exit(0)));
}
module.exports = {createServer};
