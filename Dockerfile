# Multi-environment Dockerfile for Next.js deployment
FROM node:26.15.1-alpine AS builder

# Install git for potential npm package dependencies that require it
RUN apk add --no-cache git

WORKDIR /app

# Set build arguments with defaults
ARG NODE_ENV=production
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_ENVIRONMENT
ARG NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_COMMIT_HASH
ARG NEXT_PUBLIC_STAGING_GA_ID
ARG NEXT_PUBLIC_PRODUCTION_GA_ID
ARG NEXT_PUBLIC_SENTRY_DSN
ARG SENTRY_AUTH_TOKEN
ARG SENTRY_DSN

# Set environment variables for build.
# STRIPE_SECRET_KEY is intentionally absent: it is only read at request time,
# so it is injected at container runtime (docker-compose) instead of being
# baked into image layers.
ENV NODE_ENV=$NODE_ENV
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_ENVIRONMENT=$NEXT_PUBLIC_ENVIRONMENT
ENV NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=$NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
ENV NEXT_PUBLIC_COMMIT_HASH=$NEXT_PUBLIC_COMMIT_HASH
ENV NEXT_PUBLIC_STAGING_GA_ID=$NEXT_PUBLIC_STAGING_GA_ID
ENV NEXT_PUBLIC_PRODUCTION_GA_ID=$NEXT_PUBLIC_PRODUCTION_GA_ID
ENV NEXT_PUBLIC_SENTRY_DSN=$NEXT_PUBLIC_SENTRY_DSN
ENV SENTRY_AUTH_TOKEN=$SENTRY_AUTH_TOKEN
ENV SENTRY_DSN=$SENTRY_DSN

# Copy package files and install dependencies
COPY package.json package-lock.json ./
# Install dependencies, including dev dependencies needed for build.
# NODE_ENV=production above would make npm ci skip them (Tailwind's
# PostCSS plugin is one); the runner copies only the standalone output.
RUN npm ci --include=dev

# Copy the entire project
COPY . .

# Debug environment variables at build time
RUN echo "Using NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: $NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY"

# Removed path replacements as they're not needed with proper Next.js alias configuration
RUN echo "Using Next.js path aliases for imports"

# Build the Next.js application
RUN npm run build

# Guard the failure mode from #567: the browser DSN reaches Sentry only if Next
# inlines it into the client bundle, and when it doesn't, Sentry.init disables
# itself silently. A unit test can pin the variable name but cannot observe the
# inlining, so assert it here — the only place that sees the built bundle.
RUN if [ -n "$NEXT_PUBLIC_SENTRY_DSN" ]; then \
      grep -rqF "$NEXT_PUBLIC_SENTRY_DSN" .next/static \
      || { echo "ERROR: NEXT_PUBLIC_SENTRY_DSN did not reach the client bundle; browser Sentry would be silently disabled." >&2; exit 1; }; \
      echo "✅ Browser Sentry DSN inlined into the client bundle"; \
    else \
      echo "⚠️  No NEXT_PUBLIC_SENTRY_DSN supplied; browser error tracking will be disabled in this image"; \
    fi

# Same failure shape for the release tag: the build script used to overwrite
# NEXT_PUBLIC_COMMIT_HASH with `git rev-parse`, which cannot work here because
# .dockerignore excludes .git — so every image silently shipped release
# "unknown" and Sentry could not tie an error to a deploy.
RUN if [ -n "$NEXT_PUBLIC_COMMIT_HASH" ]; then \
      grep -rqF "$NEXT_PUBLIC_COMMIT_HASH" .next/static \
      || { echo "ERROR: NEXT_PUBLIC_COMMIT_HASH did not reach the client bundle; Sentry releases would be untraceable." >&2; exit 1; }; \
      echo "✅ Commit hash inlined into the client bundle"; \
    else \
      echo "⚠️  No NEXT_PUBLIC_COMMIT_HASH supplied; this image will report release \"unknown\""; \
    fi

# Production image
FROM node:26.15.1-alpine AS runner

WORKDIR /app

# Set runtime environment variables with defaults.
# Secrets (STRIPE_SECRET_KEY, RESEND_API_KEY, ...) are never declared here:
# anything in ARG/ENV of this stage is readable via `docker inspect` on the
# shipped image. They are injected at container runtime by docker-compose.
ARG NODE_ENV=production
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_ENVIRONMENT
ARG NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_COMMIT_HASH
ARG NEXT_PUBLIC_STAGING_GA_ID
ARG NEXT_PUBLIC_PRODUCTION_GA_ID
ARG NEXT_PUBLIC_SENTRY_DSN
ARG SENTRY_DSN

ENV NODE_ENV=$NODE_ENV
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_ENVIRONMENT=$NEXT_PUBLIC_ENVIRONMENT
ENV NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=$NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
ENV NEXT_PUBLIC_COMMIT_HASH=$NEXT_PUBLIC_COMMIT_HASH
ENV NEXT_PUBLIC_STAGING_GA_ID=$NEXT_PUBLIC_STAGING_GA_ID
ENV NEXT_PUBLIC_PRODUCTION_GA_ID=$NEXT_PUBLIC_PRODUCTION_GA_ID
ENV NEXT_PUBLIC_SENTRY_DSN=$NEXT_PUBLIC_SENTRY_DSN
ENV SENTRY_DSN=$SENTRY_DSN

# Pull OS security fixes newer than the base image, and drop the npm it bundles:
# the standalone server never runs it. Keep this below the commit hash ENV, so a
# new commit re-runs it instead of reusing a stale cached layer.
RUN apk upgrade --no-cache && \
    apk add --no-cache curl && \
    rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx

# Copy necessary files from builder stage
COPY --from=builder /app/next.config.js ./
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Create a non-root user to run the application
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs && \
    chown -R nextjs:nodejs /app

# Switch to non-root user
USER nextjs

# Expose port
EXPOSE 3000

# Set the command to run the optimized app
CMD ["node", "server.js"]
