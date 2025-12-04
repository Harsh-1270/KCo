# ---------- Base image ----------
FROM node:20-slim AS base

WORKDIR /app

# Install dependencies first (cached layer)
COPY package.json package-lock.json ./
RUN npm install --production

# Copy remaining backend source
COPY src ./src

# ---------- Runtime ----------
EXPOSE 4123

# Default environment
ENV NODE_ENV=production
ENV PORT=4123

CMD ["node", "src/server.js"]
