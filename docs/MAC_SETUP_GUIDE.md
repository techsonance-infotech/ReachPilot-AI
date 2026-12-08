# ReachPilot-AI - Mac Setup Guide

This guide will help you set up the ReachPilot-AI project locally on macOS. Follow these steps in order for a smooth installation process.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation Steps](#installation-steps)
3. [Environment Configuration](#environment-configuration)
4. [Database Setup](#database-setup)
5. [Running the Application](#running-the-application)
6. [Troubleshooting](#troubleshooting)
7. [Next Steps](#next-steps)

---

## Prerequisites

Before starting, ensure you have the following installed on your Mac:

### 1. Node.js (v20.x or v21.x)

⚠️ **Important**: Use Node.js version 20 or 21. Version 23 has known compatibility issues.

```bash
# Install Node Version Manager (nvm)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Reload your shell configuration
source ~/.zshrc

# Install and use Node.js v20
nvm install 20
nvm use 20

# Verify installation
node --version
npm --version
```

### 2. Docker Desktop

Docker is required for Supabase and LocalStack services.

1. Download Docker Desktop from: https://www.docker.com/products/docker-desktop/
2. Install and start Docker Desktop
3. Verify installation:

```bash
docker --version
docker run hello-world
```

### 3. Supabase CLI

```bash
# Install Supabase CLI
npm install -g supabase
OR
brew install supabase/tap/supabase

# Verify installation
supabase --version
```

### 4. Stripe CLI

Required for local webhook testing and payment processing.

```bash
# Install via Homebrew
brew install stripe/stripe-cli/stripe

# Verify installation
stripe --version

```

---

## Installation Steps

### Step 1: Clone the Repository

```bash
git clone https://github.com/promarsal/reachpilot-ai.git
cd ReachPilot-AI
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install all dependencies for the monorepo including:

-   Main application (`app/`)
-   Database utilities (`db/`)
-   Microservices (`services/`)
-   Prompt services (`prompts/`)

### Step 3: Verify Project Structure

Your project should contain these key directories:

```
ReachPilot-AI/
├── app/                    # Next.js frontend & backend
├── db/                     # Database schemas and migrations
├── services/              # Backend microservices
│   ├── email-service/
│   ├── queue-service/
│   ├── sync-service/
│   ├── alert-service/
│   ├── video-service/
│   └── landing-page-service/
├── prompts/               # AI prompt management
├── docker-compose.yml     # Docker configuration
└── package.json          # Root package configuration
```

---

## Environment Configuration

### Step 1: Obtain Environment Files

The project requires 6 environment files:

**For Docker setup:**

-   `app/.env.docker`
-   `db/.env`
-   `services/email-service/.env.docker`
-   `services/queue-service/.env.docker`
-   `services/sync-service/.env.docker`
-   `prompts/.env`

📧 **Contact your team member** to obtain the complete `.env` files package.

### Step 2: Configure Docker Network IP (Docker Setup Only)

⚠️ **Mac Users**: Docker uses dynamic IP addresses. You need to update the IP in all `.env.docker` files.

1. Ensure Docker Desktop is running
2. Find your Docker network IP:

```bash
ifconfig bridge100 | grep inet | awk '$1=="inet" {print $2}'
# OR
ifconfig en0 | grep inet | awk '$1=="inet" {print $2}'
```

3. Update all `.env.docker` files with your IP address:

    - Replace `172.17.0.1` with your actual IP (e.g., `192.168.65.2`)
    - Files to update:
        - `app/.env.docker`
            - `NEXT_PUBLIC_SUPABASE_URL`
            - `DATABASE_URL`
            - `LINKEDIN_API_URL`
        - `db/.env`
        - `DATABASE_URL`
        - `services/alert-service/.env.docker`
            - `SUPABASE_URL`
            - `DATABASE_URL`
        - `services/email-service/.env.docker`
            - `SUPABASE_URL`
            - `DATABASE_URL`
        - `services/queue-service/.env.docker`
            - `SUPABASE_URL`
            - `DATABASE_URL`
            - `LINKED_IN_SERVICE_API_URL`
        - `services/sync-service/.env.docker`
            - `SUPABASE_URL`
        - `services/video-service/.env.docker`
            - `DATABASE_URL`

### Step 3: Configure Stripe Webhook Secret

After setting up Stripe webhooks (during the application startup), you'll need to add the webhook signing secret to your environment files:

```bash
stripe listen --api-key <STRIPE_SECRET_KEY> --forward-to localhost:3000/api/webhook
```

1. When you run above command, you'll see output like:

```
> Ready! Your webhook signing secret is whsec_1234567890abcdef...
```

---

## Database Setup

### Step 1: Start Supabase

```bash
npm run db:start
```

**Expected Output:**

```
Started supabase local development setup.

         API URL: http://127.0.0.1:54321
     GraphQL URL: http://127.0.0.1:54321/graphql/v1
           DB URL: postgresql://postgres:postgres@127.0.0.1:54322/postgres
       Studio URL: http://127.0.0.1:54323
     Inbucket URL: http://127.0.0.1:54324
       JWT secret: super-secret-jwt-token-with-at-least-32-characters-long
         anon key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 service_role key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Step 2: Apply Database Migrations

```bash
npm run db:migrate-up
```

**Expected Output:**

```
Connecting to local database...
Local database is up to date.
```

### Step 3: Handle Common Issues

**Port Already in Use Error:**

```bash
# Stop any running Supabase instances
supabase stop --project-id ReachPilot-AI
npm run db:stop

# Then restart
npm run db:start
```

**Migration Issues:**

```bash
# Reset database if migrations fail
npm run db:reset
```

---

## Running the Application

### Option 1: Docker Setup (Recommended)

1. **Start Docker Services:**

```bash
docker compose up
```

2. **Set up Stripe Webhooks (in a new terminal):**

```bash
# Forward webhooks to your local app
stripe listen --api-key <STRIPE_SECRET_KEY> --forward-to localhost:3000/api/webhook

```

3. **Access the Application:**
    - Frontend: http://localhost:3000
    - Supabase Studio: http://127.0.0.1:54323
    - Inbucket (Email): http://127.0.0.1:54324

## Troubleshooting

### Common Issues and Solutions

**1. Node.js Version Issues:**

```bash
# Switch to correct Node version
nvm use 20
```

**2. Docker Memory Issues:**

-   Increase Docker Desktop memory allocation
-   Close unused applications to free up system resources

**3. Port Conflicts:**

```bash
# Check what's using port 3000
lsof -i :3000
# Kill process if needed
kill -9 <PID>
```

**4. Database Connection Issues:**

```bash
# Reset Supabase completely
npm run db:stop
npm run db:start
npm run db:reset
```

---

## Next Steps

After successful setup:

1. **Create a User Account:**

    - Access Supabase Studio: http://127.0.0.1:54323
    - Navigate to Authentication → Users
    - Create a new user account

2. **Generate Sample Data:**

```bash
npm run db:reset:sample
```

3. **Access the Application:**

    - Visit http://localhost:3000
    - Log in with your created user account

4. **Explore the Features:**
    - Campaign management
    - AI-powered outreach
    - Analytics dashboard
    - CRM integrations

---

## Additional Resources

-   **Project Documentation**: See `README.md` for detailed feature information
-   **API Documentation**: Available at `/docs` when running locally
-   **Supabase Dashboard**: http://127.0.0.1:54323
-   **Email Testing**: http://127.0.0.1:54324 (Inbucket)

---

## Support

If you encounter issues:

1. Check the [Troubleshooting](#troubleshooting) section
2. Review the main `README.md` for additional FAQs
3. Ensure all environment files are correctly configured
4. Verify Docker Desktop is running and has sufficient resources

---

**✅ Setup Complete!** You're now ready to explore ReachPilot-AI's AI-powered outreach platform.
