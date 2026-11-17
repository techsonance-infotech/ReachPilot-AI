FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY services/sync-service/package*.json ./services/sync-service/
COPY db/package*.json ./db/

RUN npm install

# Create non-root user first
RUN addgroup --system --gid 1001 nodegroup && \
    adduser --system --uid 1001 --ingroup nodegroup nodeuser

# Copy the rest of the application with correct ownership
COPY --chown=nodeuser:nodegroup ./services/sync-service ./services/sync-service
COPY --chown=nodeuser:nodegroup ./db ./db

WORKDIR /app/services/sync-service

RUN npm run build

# Switch to non-root user
USER nodeuser

CMD ["npm", "start"]
