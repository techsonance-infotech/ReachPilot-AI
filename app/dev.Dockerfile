FROM node:20-alpine
ENV NEXT_TELEMETRY_DISABLED 1

WORKDIR /app

# Copy package.json files for workspace setup
COPY package*.json ./
COPY app/package*.json ./app/
COPY db/package*.json ./db/
COPY prompts/package*.json ./prompts/

# Install dependencies for puppeteer
RUN apk add --no-cache \
      chromium \
      nss \
      freetype \
      harfbuzz \
      ca-certificates \
      ttf-freefont

# Install dependencies
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser
RUN npm install puppeteer@23.5.0

# Copy the rest of the application
COPY ./app ./app
COPY ./db ./db
COPY ./prompts ./prompts

# Set working directory to the app folder
WORKDIR /app/app

CMD ["npm", "run", "dev:turbo"]
