
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY src ./src
COPY esbuild.config.js ./

# Run esbuild — produces dist/server.js
RUN npm run build


FROM node:20-alpine AS runtime

LABEL maintainer="learning-docker"
LABEL version="1.0.0"
LABEL description="Books REST API — Node.js Docker example"

WORKDIR /app

RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy ONLY the bundled output from builder stage
# src/ and esbuild.config.js are left behind — never in this image
COPY package*.json ./

# --omit=dev skips esbuild and other devDependencies
# node_modules here only contains: express, pg, dotenv
RUN npm install --omit=dev

COPY --from=builder /app/dist ./dist
 
# Copy .env if it exists (optional — prefer env vars at runtime)
COPY .env* ./

# Set environment variables baked into the image
# Can be overridden at runtime via docker run -e or docker-compose env
ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0

# Switch to non-root user — all subsequent commands run as appuser
USER appuser

# Document which port the app listens on
# This does NOT open the port — that happens at docker run -p
EXPOSE 3000

# Health check — Docker daemon pings this every 30s
# If it fails 3 times, container is marked unhealthy
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3000/health || exit 1

# The main process — becomes PID 1 inside the container
# Use exec form [""] not shell form "" — handles SIGTERM correctly
ENTRYPOINT ["node", "dist/server.js"]