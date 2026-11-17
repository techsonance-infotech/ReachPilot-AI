FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY services/queue-service/package*.json ./services/queue-service/
COPY db/package*.json ./db/
COPY prompts/package*.json ./prompts/

RUN npm install

# Create non-root user first
RUN addgroup --system --gid 1001 nodegroup && \
    adduser --system --uid 1001 --ingroup nodegroup nodeuser

# Copy the rest of the application with correct ownership
COPY --chown=nodeuser:nodegroup ./services/queue-service ./services/queue-service
COPY --chown=nodeuser:nodegroup ./db ./db
COPY --chown=nodeuser:nodegroup ./prompts ./prompts

WORKDIR /app/services/queue-service

RUN npm run build

# Switch to non-root user
USER nodeuser

CMD ["npm", "start"]
