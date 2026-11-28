# DevOps observability lab

A small HTTP service used to exercise container delivery and monitoring without external dependencies or production credentials.

## Run locally

Requires Docker with Compose v2.

```sh
docker compose up -d --build
curl http://localhost:8080/healthz
curl http://localhost:8080/metrics
node --test
```

Prometheus: http://localhost:9090. Grafana: http://localhost:3000 (local default admin credentials; change on first login). The Prometheus data source is provisioned automatically.

## Monitoring

Use these PromQL expressions in Grafana Explore:
- Traffic: `rate(lab_http_requests_total[1m])`
- Error ratio: `rate(lab_http_errors_total[1m]) / clamp_min(rate(lab_http_requests_total[1m]), 0.001)`
- Mean handler duration: `rate(lab_http_duration_seconds_sum[1m]) / clamp_min(rate(lab_http_duration_seconds_count[1m]), 0.001)`
- Availability: `up{job="api"}`

Stop the API with `docker compose stop api` and inspect Prometheus Alerts after 30 seconds plus evaluation delay. Restart with `docker compose start api`. The demo-error endpoint returns 503 only when explicitly enabled. Generate repeated requests to exercise the error-ratio rule.

## Delivery

CI runs unit tests, builds containers, checks Prometheus configuration and smoke-tests the stack. A version tag triggers a separate image publication workflow to GHCR. This is artifact delivery, not automatic deployment to production.

## Limitations

This is a learning lab, not an exchange or a production service. Metrics reset on restart; handler timing is not end-to-end latency. No TLS, persistent monitoring storage, alert notification routing or production secrets are configured. All published local ports bind to loopback.

Clean up: `docker compose down`.
