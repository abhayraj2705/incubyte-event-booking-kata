# Production image for the API. Dev dependencies stay installed so the
# seed scripts (run with tsx) work inside the container.
FROM node:22-alpine
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json tsconfig.build.json ./
COPY src ./src
COPY scripts ./scripts
RUN npm run build

ENV NODE_ENV=production
USER node
EXPOSE 5000
CMD ["node", "dist/server.js"]
