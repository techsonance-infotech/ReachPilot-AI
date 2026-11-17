FROM node:20-alpine

# Create non-root user first
RUN addgroup --system --gid 1001 nodegroup && \
    adduser --system --uid 1001 --ingroup nodegroup nodeuser

# Create app directory with correct ownership
RUN mkdir -p /app && chown -R nodeuser:nodegroup /app

WORKDIR /app

# Copy package files with correct ownership
COPY --chown=nodeuser:nodegroup package*.json ./
COPY --chown=nodeuser:nodegroup services/alert-service/package*.json ./services/alert-service/
COPY --chown=nodeuser:nodegroup db/package*.json ./db/

# Switch to non-root user for npm operations
USER nodeuser

RUN npm install

# Copy the rest of the application with correct ownership
COPY --chown=nodeuser:nodegroup ./services/alert-service ./services/alert-service
COPY --chown=nodeuser:nodegroup ./db ./db

WORKDIR /app/services/alert-service

RUN npm run build

CMD ["npm", "start"]
