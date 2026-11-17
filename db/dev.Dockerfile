# Use Alpine Linux as the base image
FROM alpine:3.18

# Install necessary dependencies
RUN apk add --no-cache \
    nodejs \
    npm \
    docker \
    docker-compose

# Install Supabase CLI
RUN npm install -g supabase

# Set the working directory
WORKDIR /app

# Create non-root user
RUN addgroup --system --gid 1001 nodegroup && \
    adduser --system --uid 1001 --ingroup nodegroup nodeuser

# Switch to non-root user
USER nodeuser

# Expose the default Supabase port
EXPOSE 54321
EXPOSE 54322
EXPOSE 54323
EXPOSE 54324

# Start Supabase
CMD ["supabase", "start"]
