# Stage 1 — build the app
FROM node:20-slim AS builder
WORKDIR /app

# copy package files and install
COPY package.json package-lock.json* ./
RUN npm ci --legacy-peer-deps

# copy source and build
COPY . .
RUN npm run build

# Stage 2 — nginx static server with proxy for /api
FROM nginx:1.25-alpine
RUN rm /etc/nginx/conf.d/default.conf

RUN printf '%s\n' \
'server {' \
'  listen 80;' \
'  server_name _;' \
'  root /usr/share/nginx/html;' \
'  index index.html;' \
'' \
'  location /api/ {' \
'    proxy_pass http://backend:4123;' \
'    proxy_http_version 1.1;' \
'    proxy_set_header Upgrade $http_upgrade;' \
'    proxy_set_header Connection "upgrade";' \
'    proxy_set_header Host $host;' \
'    proxy_set_header X-Real-IP $remote_addr;' \
'    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;' \
'    proxy_set_header X-Forwarded-Proto $scheme;' \
'    proxy_connect_timeout 5s;' \
'    proxy_read_timeout 60s;' \
'  }' \
'' \
'  location / {' \
'    try_files $uri $uri/ /index.html;' \
'  }' \
'}' > /etc/nginx/conf.d/default.conf

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
