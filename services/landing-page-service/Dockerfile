FROM node:20-alpine AS base

FROM base AS deps

WORKDIR /app

COPY services/landing-page-service/package.json services/landing-page-service/yarn.lock* services/landing-page-service/package-lock.json* services/landing-page-service/pnpm-lock.yaml* ./
RUN npm install

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY services/landing-page-service .

ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

FROM nginx:alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN apk add --no-cache nodejs npm python3 py3-pip certbot certbot-nginx bash curl openssl

RUN npm install pg node-cron dotenv

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

COPY services/landing-page-service/domain.js /app/
COPY services/landing-page-service/.env* /app/

RUN mkdir -p /etc/nginx/conf.d /etc/nginx/conf.d/custom
COPY services/landing-page-service/nginx.conf /etc/nginx/conf.d/default.conf
RUN printf 'include /etc/nginx/conf.d/custom/*.conf;\n' > /etc/nginx/conf.d/include-custom.conf

RUN openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout /etc/nginx/conf.d/default-key.pem \
    -out /etc/nginx/conf.d/default-cert.pem \
    -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"
RUN chmod 755 /etc/nginx/conf.d && chmod 644 /etc/nginx/conf.d/default-cert.pem && chown root:nginx /etc/nginx/conf.d/default-key.pem && chmod 640 /etc/nginx/conf.d/default-key.pem

RUN mkdir -p /var/www/html/.well-known/acme-challenge
RUN chown -R nginx:nginx /var/www/html
RUN chmod -R 755 /var/www/html

RUN mkdir -p /var/cache/nginx/client_temp /var/cache/nginx/proxy_temp /var/cache/nginx/fastcgi_temp /var/cache/nginx/uwsgi_temp /var/cache/nginx/scgi_temp && chown -R nginx:nginx /var/cache/nginx && chmod -R 750 /var/cache/nginx
RUN mkdir -p /var/lib/nginx && chown -R nginx:nginx /var/lib/nginx && chmod -R 750 /var/lib/nginx

RUN mkdir -p /var/log/nginx && chmod 755 /var/log/nginx && ln -sf /dev/stdout /var/log/nginx/access.log && ln -sf /dev/stderr /var/log/nginx/error.log && chown -R nginx:nginx /var/log/nginx
RUN mkdir -p /var/run/nginx && chown -R nginx:nginx /var/run/nginx && chmod 755 /var/run/nginx

RUN mkdir -p /efs/letsencrypt /efs/nginx-custom /efs/acme-webroot \
    && rm -rf /etc/letsencrypt /etc/nginx/conf.d/custom /var/www/html \
    && ln -s /efs/letsencrypt /etc/letsencrypt \
    && ln -s /efs/nginx-custom /etc/nginx/conf.d/custom \
    && ln -s /efs/acme-webroot /var/www/html

RUN mkdir -p /var/log/letsencrypt && chown -R nginx:nginx /var/log/letsencrypt
RUN mkdir -p /var/lib/letsencrypt && chown -R nginx:nginx /var/lib/letsencrypt

RUN chgrp -R nginx /etc/nginx && chmod -R g+rX /etc/nginx

# expose a single volume; AWS task will mount the EFS share to /efs
VOLUME /efs

COPY <<EOF /start.sh
#!/bin/bash
set -e

echo "Starting container initialization..."

# ensure EFS subdirs exist with proper permissions (run as root)
echo "Setting up EFS directories..."
sudo mkdir -p /efs/letsencrypt /efs/nginx-custom /efs/acme-webroot
sudo chmod -R 755 /efs/letsencrypt /efs/nginx-custom /efs/acme-webroot
sudo chown -R nginx:nginx /efs/letsencrypt /efs/nginx-custom /efs/acme-webroot

# Wait for EFS to be fully accessible
echo "Verifying EFS accessibility..."
timeout=30
count=0
while [ \$count -lt \$timeout ]; do
  if [ -w /efs/nginx-custom ] && [ -w /efs/letsencrypt ] && [ -w /efs/acme-webroot ]; then
    echo "EFS directories are accessible"
    break
  fi
  echo "Waiting for EFS to be fully accessible... (\$count/\$timeout)"
  sleep 1
  count=\$((count + 1))
done

if [ \$count -eq \$timeout ]; then
  echo "ERROR: EFS not accessible after \$timeout seconds"
  exit 1
fi

# legacy migration: if /efs/live exists and /efs/letsencrypt/live does not, move it
if [ -d /efs/live ] && [ ! -d /efs/letsencrypt/live ]; then
  echo "Migrating legacy certbot layout to /efs/letsencrypt"
  sudo mv /efs/live /efs/letsencrypt/
fi

# ensure nginx log directory exists and is writable by root
sudo mkdir -p /var/log/nginx
sudo chmod 755 /var/log/nginx

# Test nginx configuration before starting
echo "Testing nginx configuration..."
if ! nginx -t; then
  echo "ERROR: Nginx configuration test failed"
  exit 1
fi

# Start nginx
echo "Starting nginx..."
nginx -g 'daemon off; error_log /dev/stderr notice;' &
NGINX_PID=\$!

# Wait a moment for nginx to fully start
sleep 2

# Verify nginx is running
if ! kill -0 \$NGINX_PID 2>/dev/null; then
  echo "ERROR: Nginx failed to start"
  exit 1
fi

echo "Nginx started successfully with PID \$NGINX_PID"

# Start domain management service
echo "Starting domain management service..."
sudo -u nginx -E node /app/domain.js 2>&1 &

# Start certificate renewal service
echo "Starting certificate renewal service..."
(while true; do sudo -u nginx -E certbot renew --quiet; sleep 12h; done) 2>&1 &

echo "Starting main application..."
cd /app
exec sudo -u nginx -E node server.js
EOF

RUN chmod +x /start.sh

# Change ownership of application files to nginx user
RUN chown -R nginx:nginx /app

# Install sudo for the nginx user
RUN apk add --no-cache sudo && echo "nginx ALL=(ALL) NOPASSWD:ALL" >> /etc/sudoers

EXPOSE 80 443 3000
CMD ["/start.sh"]
