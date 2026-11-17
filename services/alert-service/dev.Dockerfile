FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY services/alert-service/package*.json ./services/alert-service/
COPY db/package*.json ./db/

RUN npm install

# Create non-root user first
RUN addgroup --system --gid 1001 nodegroup && \
    adduser --system --uid 1001 --ingroup nodegroup nodeuser

# Copy the rest of the application with correct ownership
COPY --chown=nodeuser:nodegroup ./services/alert-service ./services/alert-service
COPY --chown=nodeuser:nodegroup ./db ./db

WORKDIR /app/services/alert-service

# Switch to non-root user
USER nodeuser

CMD ["npm", "run", "dev"]