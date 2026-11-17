FROM node:20-alpine
ENV NEXT_TELEMETRY_DISABLED 1

WORKDIR /app
COPY services/landing-page-service/package*.json ./

RUN npm install

# Create non-root user first
RUN addgroup --system --gid 1001 nodegroup && \
    adduser --system --uid 1001 --ingroup nodegroup nodeuser

# Copy the rest of the application with correct ownership
COPY --chown=nodeuser:nodegroup ./services/landing-page-service ./

WORKDIR /app/services/landing-page-service

# Create .next directory with correct permissions
RUN mkdir -p .next && chown -R nodeuser:nodegroup .next

# Switch to non-root user
USER nodeuser

CMD ["npm", "run", "dev"]
