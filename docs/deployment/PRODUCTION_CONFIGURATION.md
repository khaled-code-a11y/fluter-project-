# Production Configuration & Deployment Guide

## Required Environment Variables
- `NODE_ENV=production` — enforces `isTestingMode = false` at startup, locks `POST /api/admin/toggle-testing-mode` (`403`), disables `/api/reset` and `/api/cooldown/skip` (`403`), requires `Origin`/`Referer` on state-changing API calls, and enables `; Secure` on all cookies.
- `PORT=3000` — server listening port (`server.listen(PORT, '127.0.0.1')`).
- `SAYH_ALLOWED_ORIGINS=https://your-domain.com` — exact comma-separated allowlist of production HTTPS origins.
- `SAYH_TRUST_PROXY=1` — enable only behind a controlled Nginx/Caddy/Cloudflare TLS reverse proxy.

## Sample Nginx Reverse Proxy (TLS + SSE)
```nginx
server {
  listen 443 ssl http2;
  server_name your-domain.com;
  ssl_protocols TLSv1.2 TLSv1.3;
  client_max_body_size 55M;

  location /api/realtime/stream {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Connection "";
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto https;
    proxy_buffering off;
    proxy_read_timeout 3600s;
  }

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto https;
  }
}
```
