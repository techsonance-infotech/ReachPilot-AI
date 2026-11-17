FROM node:20-alpine

WORKDIR /app

RUN apk add --no-cache \
      chromium \
      nss \
      freetype \
      harfbuzz \
      ca-certificates \
      ttf-freefont \
      ffmpeg

ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD="true"

COPY package*.json ./
COPY services/video-service/package*.json ./services/video-service/
COPY db/package*.json ./db/

RUN npm install

# Create non-root user first
RUN addgroup --system --gid 1001 nodegroup && \
    adduser --system --uid 1001 --ingroup nodegroup nodeuser

# Create a dedicated working directory for video processing
RUN mkdir -p /app/videos && \
    chown -R nodeuser:nodegroup /app/videos

# Copy the rest of the application with correct ownership
COPY --chown=nodeuser:nodegroup ./services/video-service ./services/video-service
COPY --chown=nodeuser:nodegroup ./db ./db

WORKDIR /app/services/video-service

RUN npm run build

# Switch to non-root user
USER nodeuser

CMD ["npm", "start"]
