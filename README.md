# Table of Contents

-   [ReachPilot-AI](#ReachPilot-AI)

    -   [Getting Started](#getting-started)
        -   [Installation using Docker (Linux / Mac / (maybe) Windows)](#installation-using-docker-linux--mac--maybe-windows)
        -   [Native Installation (Windows / Linux / Mac)](#native-installation-windows--linux--mac)
        -   [App setup](#app-setup)
        -   [Use remote instance of Supabase](#use-remote-instance-of-supabase)
    -   [Developer Contribution and Workflows](#developer-contribution-and-workflows)

        -   [Workflow for making feature changes](#workflow-for-making-feature-changes)
        -   [Workflow for making hotfixes in production](#workflow-for-making-hotfixes-in-production)

    -   [Additional Docs and FAQs](#additional-docs-and-faqs)

# ReachPilot-AI

<details>
<summary>Click here to expand and see the details</summary>

<p>
ReachPilot-AI is an innovative AI-powered platform designed to revolutionize your outreach and lead generation strategies.
</p>

Features:

-   AI-driven persona creation and targeting
-   Automated campaign management
-   Multi-channel outreach (LinkedIn, email, phone, etc.)
-   Advanced analytics and reporting
-   Integration with popular CRM systems (Hubspot, Salesforce, etc.)
</details>

---

## Getting Started

<details>
<summary>Click here to expand and see the details</summary>

<p>
You can either run the app "natively" or using Docker. However, you'll need Docker for Supabase and LocalStack even if you want to run the app natively. In the Docker workflow, some of the services will be run directly inside Docker so you don't need to install them separately.

There are **4 major sections** in the installation process:

0. Use NodJS 20 or 21. We know that v23 causes some issue with one of the dependencies.

-   Install `nvm` - Node Version Manager and use `nvm use 20` to setup and install the latest Nodejs v20.

1. Clone the project and run the app see: [Installation using Docker (Linux / Mac / (maybe) Windows)](#installation-using-docker-linux--mac--maybe-windows) or [Native Installation (Windows / Linux / Mac)](#native-installation-windows--linux--mac)
2. Setup a user in Supabase to login to the app see: [Setup a user in Supabase to login to the app](#setup-a-user-in-supabase-to-login-to-the-app)
3. Setup some seed data to quickly get started see: [Setup some seed data to quickly get started](#setup-some-seed-data-to-quickly-get-started)
4. Read additional docs and FAQs for more details see: [Additional Docs and FAQs](#additional-docs-and-faqs) **NOTE: If you have problems during installation, please read the [Additional Docs and FAQs](#additional-docs-and-faqs)**

### Project structure

This is a monorepo with the following main folders:

-   `app/`: Next.js frontend & backend browser application (`Next.js`)
-   `db/`: Database schemas, models and migrations (`Typescript` & `Supabase`)
-   `services/`: Backend microservices - `queue-service/`: Processes emails, launches campaigns (`Node.js`) - `email-service/`: Syncs and sends out emails, tracks email opens and clicks (`Node.js`) - `sync-service/`: Syncs all data from Salesforce and Hubspot to the database (`Node.js`) - `landing-page-service/` - Displays landing page for a given email id by getting the details about that email and the campaign - `alert-service/` - Send out email alerts if the service is down?
</details>

---

## Installation using Docker (Linux / Mac / (maybe) Windows)

<details>
<summary>Click here to expand and see the details</summary>

1.  Clone the repository:

    ```
    git clone https://github.com/promarsal/reachpilot-ai.git
    cd ReachPilot-AI
    ```

1.  Install dependencies

    -   Docker and Docker Compose (latest version)

        -   <a href="https://docs.docker.com/engine/install/" target="_blank">https://docs.docker.com/engine/install/</a>
        -   Verify it's installed with `docker --version`
        -   Verify that it's set up correctly with `docker run hello-world`
            -   If you get an error like: `Cannot connect to the Docker daemon at unix:///var/run/docker.sock. Is the docker daemon running?.`
            -   Ensure that Docker is running by starting starting Docker Desktop
            -   Or if you're running Linux, follow the instructions here: <a href="https://docs.docker.com/engine/install/linux-postinstall/" target="_blank">https://docs.docker.com/engine/install/linux-postinstall/</a>
        -   Prerequisite for LocalStack and Supabase

    -   Supabase CLI (latest version)
        -   <a href="https://supabase.com/docs/guides/cli/getting-started" target="_blank">https://supabase.com/docs/guides/cli/getting-started</a>
            -   Note: You only need to install it, you don't have to set it up right now by running `supabase init` or `supabase start`
            -   Verify it's installed: `supabase --version`
        -   Used as the database for the app and for authentication in the app

1.  Install dependencies

    ```
    npm install
    ```

1.  Set up environment variables:

    -   There are a total of 6 ENV files (`.env` or `.env.docker`) files for different services
        -   `app/.env.docker`
        -   `db/.env`
        -   `services/email-service/.env.docker`
        -   `services/queue-service/.env.docker`
        -   `services/sync-service/.env.docker`
        -   `prompts/.env`
    -   Ask another team member for the zip containing all the `.env.docker` files
    -   Once you have the zip, place each `.env.docker` file into their respective directories
    -   Double-check that you have all the `.env.docker` files

    ### Additional Setup for Mac / Windows Users (Update IP Address in the `.env.docker` files)

    **IMPORTANT(Mac/Windows users):** Docker uses dynamic IP addresses for Docker networks, meaning that the default IP address in `.env.docker` files is invalid for Mac users.

    To fix this: find the dynamic IP address of the Docker network and update it in all `.env.docker` files

    1. Make sure Docker Desktop is running
    1. Run the following to get the IP address

    ```
    ifconfig bridge100 | grep inet | awk '$1=="inet" {print $2}'

    OR, run the following:

    ifconfig en0 | grep inet | awk '$1=="inet" {print $2}'
    ```

    -   The output should be an IP address (e.g. `192.168.65.2`)
    -   Copy the IP address
    -   Update all `.env.docker` files with the IP address you got in the previous step
    -   e.g. `SUPABASE_URL="http://172.17.0.1:54321"` -> `SUPABASE_URL="http://192.168.65.2:54321"`
    -   `app/.env.docker` - `NEXT_PUBLIC_SUPABASE_URL`
    -   `services/email-service/.env.docker` - `SUPABASE_URL`
    -   `services/queue-service/.env.docker` - `SUPABASE_URL`
    -   `services/sync-service/.env.docker` - `SUPABASE_URL`
    -   Search the repo for `172.17.0.1` and make sure all of the references are replaced by your new IP (e.g. `192.168.65.2`)

1.  Start and initialize Supabase

        You can also use a remote instance of Supabase (if you have a weaker machine or you want to avoid setting up Supabase locally) [here](#use-remote-instance-of-supabase)

        **Start the database:**

        ```
        npm run db:start
        ```

        **If it started successfully, you should see the following output which shows keys and URLs for the local database instance (the `anon` and `secret_role` keys are already in the `.env` files):**

        ```
        ➜  ReachPilot-AI git:(main) ✗ npm run db:start

        > ReachPilot-AI@1.0.0 db:start
        > npm run -w @reachpilot-ai/db db:start


        > @reachpilot-ai/db@1.0.0 db:start
        > supabase start

        Started supabase local development setup.

                API URL: http://127.0.0.1:54321
            GraphQL URL: http://127.0.0.1:54321/graphql/v1
                  DB URL: postgresql://postgres:postgres@127.0.0.1:54322/postgres
                    Studio URL: http://127.0.0.1:54323
        Inbucket URL: http://127.0.0.1:54324
          JWT secret: [REMOVED FOR SECURITY]
            anon key: [REMOVED FOR SECURITY]

    service_role key: [REMOVED FOR SECURITY] ```

        ### Potential Error and how to fix it

        Port is already in use Error: This means that there is another supabase instance running.

        ```
        Stopping containers...
        failed to start docker container: Error response from daemon: driver failed programming external connectivity on endpoint supabase_db_reachpilot-db (c32b38394bef58f2041345694fe0aa02b855e2212b6d6b8a2418e986f7db8a4e): Bind for 0.0.0.0:5432 failed: port is already allocated

        Try stopping the running project with supabase stop --project-id ReachPilot-AI
        ```

        You need to stop that other supabase instance by running the following command:

        1. `supabase stop --project-id ReachPilot-AI`
        2. `npm run db:stop`
        3. After running the two above commands, re-run `npm run db:start`.

        If you get a message that `supabase start is already running` then continue to the next step.

        ### Apply all migrations on the database

        **Apply all migrations on the database, the migrations most likely have been applied with the above step but run the following command to verify:**

        ```
        npm run db:migrate-up

        # If you get any errors like: Found local migration files to be inserted before the last migration on remote database.

        cd db && npm run db:migrate-up -- --include-all
        ```

        **Output:**

        ```
        ➜  ReachPilot-AI git:(main) ✗ npm run db:migrate-up

        > ReachPilot-AI@1.0.0 db:migrate-up
        > npm run -w @reachpilot-ai/db db:migrate-up


        > @reachpilot-ai/db@1.0.0 db:migrate-up
        > supabase migration up --local

        Connecting to local database...
        Local database is up to date.
        ```

        ### Potential Error and how to fix it

        If you get an error with the migration (e.g. some table exists or some migrations are already applied), try running: `npm run db:reset`

1.  Start docker compose

    ```
    docker compose up
    ```

    You should see the apps and services starting up in the terminal.

    ### Potential Error and Solution: Python Installation Error

    If you encounter an error related to Python installation that looks like this:

    ```
    npm error gyp ERR! find Python You need to install the latest version of Python.
    npm error gyp ERR! find Python Node-gyp should be able to find and use Python.
    // ... more error messages ...
    failed to solve: process "/bin/sh -c npm install" did not complete successfully: exit code: 1
    ```

    This error occurs because the queue-service needs Python for some dependencies. To fix this:

    1. Open `queue-service/dev.Dockerfile`
    2. Add the following lines after the base image declaration:

    ![image](docs/images/python-error.png)

    ```dockerfile
    # Add Python and build dependencies including Linux headers
    RUN apk add --no-cache \
        python3 \
        make \
        g++ \
        gcc \
        py3-pip \
        linux-headers \
        musl-dev
    ```

    3. Save the file and run `docker compose up` again

1.  Read the App setup section
    #### IMPORTANT: To start using the app continue to the [App Setup section](#app-setup)
    -   The App Setup section includes instructions on setting up a user and all the data in the app to allow campaign creation and use of the app
    -   It's recommended to instead use the user with pre-existing data to quickly get started in the section [Log into an account with some test data](#log-into-an-account-with-some-test-data)

</details>

---

## Native Installation (Windows / Linux / Mac)

<details>
<summary>Click here to expand and see the details</summary>

These steps are for Windows and Mac users where you'll use very little Docker for Supabase and LocalStack. You still need Docker running but most of the services will be running natively.

1.  Clone the repository:

    ```
    git clone https://github.com/promarsal/reachpilot-ai.git
    cd ReachPilot-AI
    ```

1.  Install dependencies

    -   Node.js (v20.x)
        -   <a href="https://nodejs.org/en/download/" target="_blank">https://nodejs.org/en/download/</a>
        -   Verify it's installed: `node --version` and `npm --version`
        -   Prerequisite for the app and services
    -   Docker (latest version)
        -   <a href="https://docs.docker.com/engine/install/" target="_blank">https://docs.docker.com/engine/install/</a>
        -   Verify it's installed with `docker --version`
        -   Verify that it's set up correctly with `docker run hello-world`
            -   You should see it pull an image and run a container (you can close this terminal)
            -   If you get an error like: `Cannot connect to the Docker daemon at unix:///var/run/docker.sock. Is the docker daemon running?.`
                -   Ensure that Docker is running by starting starting Docker Desktop
                -   Or if you're running Linux, follow the instructions here: <a href="https://docs.docker.com/engine/install/linux-postinstall/" target="_blank">https://docs.docker.com/engine/install/linux-postinstall/</a>
        -   Prerequisite for LocalStack and Supabase
    -   Supabase CLI (latest version)
        -   <a href="https://supabase.com/docs/guides/cli/getting-started" target="_blank">https://supabase.com/docs/guides/cli/getting-started</a>
            -   Note: You only need to install it, you don't have to set it up right now by running `supabase init` or `supabase start`
            -   Verify it's installed: `supabase --version`
        -   Used as the database for the app and for authentication in the app
    -   LocalStack (v3.7.2)
        -   <a href="https://docs.localstack.cloud/getting-started/installation/#localstack-cli" target="_blank">https://docs.localstack.cloud/getting-started/installation/#localstack-cli</a>
        -   Verify it's installed: `localstack --version`
        -   Used for a locally hosted AWS SQS, it's used to communicate between services and the app as a queueing system
    -   AWS CLI (latest version)
        -   <a href="https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html" target="_blank">https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html</a>
        -   Verify it's installed: `aws --version`
        -   Needed for LocalStack AWS CLI
    -   Python (v3.12.6)
        -   <a href="https://www.python.org/" target="_blank">https://www.python.org/</a>
        -   `pip` is needed for LocalStack AWS CLI
        -   Verify it's installed: `python3 --version` and `pip --version`
        -   Prerequisite for LocalStack AWS CLI
    -   LocalStack AWS CLI (latest version)
        -   <a href="https://github.com/localstack/awscli-local" target="_blank">https://github.com/localstack/awscli-local</a>
        -   `pip install awscli-local`
        -   If you receive an error, run `pip install awscli-local --break-system-packages`
        -   Verify it's installed: `awslocal --version`
        -   Used for running commands for LocalStack

1.  Install dependencies

    ```
    npm install
    ```

1.  Set up environment variables:

    -   There are 6 `.env` files for different services
        -   `app/.env`
        -   `db/.env`
        -   `services/email-service/.env`
        -   `services/queue-service/.env`
        -   `services/sync-service/.env`
        -   `prompts/.env`
    -   Ask another team member for the zip containing all the `.env` files
    -   Once you have the zip, place each `.env` file into their respective directories
    -   Double-check that you have all the `.env` files

1.  Start and initialize Supabase (Local)

        You can also use a remote instance of Supabase (if you have a weaker machine or you want to avoid setting up Supabase locally) [here](#use-remote-instance-of-supabase)

        **Start the database:**

        ```
        npm run db:start
        ```

        **If it started successfully, you should see the following output which shows keys and URLs for the local database instance (the `anon` and `secret_role` keys are already in the `.env` files):**

        ```
        ➜  ReachPilot-AI git:(main) ✗ npm run db:start

        > ReachPilot-AI@1.0.0 db:start
        > npm run -w @reachpilot-ai/db db:start


        > @reachpilot-ai/db@1.0.0 db:start
        > supabase start

        Started supabase local development setup.

                API URL: http://127.0.0.1:54321
                GraphQL URL: http://127.0.0.1:54321/graphql/v1
              DB URL: postgresql://postgres:postgres@127.0.0.1:54322/postgres
          Studio URL: http://127.0.0.1:54323
        Inbucket URL: http://127.0.0.1:54324
          JWT secret: [REMOVED FOR SECURITY]
            anon key: [REMOVED FOR SECURITY]

    service_role key: [REMOVED FOR SECURITY] ```

        If you get an error that the port is already in use (like below) that means that there is another supabase instance running.
        You need to stop that other supabase instance by running the command listed in the output (for the below example: `supabase stop --project-id ReachPilot-AI`).
        Also run `npm run db:stop`.
        After running the two above commands, re-run `npm run db:start`.

        ```
        Stopping containers...
        failed to start docker container: Error response from daemon: driver failed programming external connectivity on endpoint supabase_db_reachpilot-db (c32b38394bef58f2041345694fe0aa02b855e2212b6d6b8a2418e986f7db8a4e): Bind for 0.0.0.0:5432 failed: port is already allocated

        Try stopping the running project with supabase stop --project-id ReachPilot-AI
        ```

        If you get a message that `supabase start is already running` then continue to the next step.

        **Apply all migrations on the database, the migrations most likely have been applied with the above step but run the following command to verify:**

        ```
        npm run db:migrate-up
        ```

        **Output:**

        ```
        ➜  ReachPilot-AI git:(main) ✗ npm run db:migrate-up

        > ReachPilot-AI@1.0.0 db:migrate-up
        > npm run -w @reachpilot-ai/db db:migrate-up


        > @reachpilot-ai/db@1.0.0 db:migrate-up
        > supabase migration up --local

        Connecting to local database...
        Local database is up to date.
        ```

        If you get an error with the migration (e.g. some table exists or some migrations are already applied), try running `npm run db:reset`

1.  Start and set up LocalStack  
    NOTE: every time your system restarts you need to start LocalStack each time and create the queues again (Run everything below after each restart)

    **Start LocalStack:**

    ```
      localstack start -d
    ```

    **Output:**

    ```
    ➜  ~ localstack start -d

          __                     _______ __             __
         / /   ____  _________ _/ / ___// /_____ ______/ /__
        / /   / __ \/ ___/ __ `/ /\__ \/ __/ __ `/ ___/ //_/
       / /___/ /_/ / /__/ /_/ / /___/ / /_/ /_/ / /__/ ,<
      /_____/\____/\___/\__,_/_//____/\__/\__,_/\___/_/|_|

    💻 LocalStack CLI 3.5.0
    👤 Profile: default

    [10:41:23] starting LocalStack in Docker mode 🐳               localstack.py:503
              preparing environment                               bootstrap.py:1283
              configuring container                               bootstrap.py:1291
              starting container                                  bootstrap.py:1301
    [10:41:24] detaching
    ```

    **Verify that LocalStack is running:**

    ```
    localstack status
    ```

    **Output:**

    ```
    ➜  ReachPilot-AI git:(main) ✗ localstack status
    ┌─────────────────┬───────────────────────────────────────────────────────┐
    │ Runtime version │ 3.6.1.dev                                             │
    │ Docker image    │ tag: latest, id: d16e70dc5962, 📆 2024-08-02T13:10:51 │
    │ Runtime status  │ ✔ running (name: "localstack-main", IP: 172.17.0.2)   │
    └─────────────────┴───────────────────────────────────────────────────────┘
    ```

    If it's not running, start it again with `localstack start -d`

    **Create all of the queues needed:**

    ```
      awslocal sqs create-queue --queue-name launcher --region us-east-1
      awslocal sqs create-queue --queue-name follower --region us-east-1
      awslocal sqs create-queue --queue-name linker --region us-east-1
      awslocal sqs create-queue --queue-name syncer --region us-east-1
      awslocal sqs create-queue --queue-name listener --region us-east-1
    ```

    **Optional:** You can run these commands in parallel by adding `&` at the end of each line:

    ```
      awslocal sqs create-queue --queue-name launcher --region us-east-1 &
      awslocal sqs create-queue --queue-name follower --region us-east-1 &
      awslocal sqs create-queue --queue-name linker --region us-east-1 &
      awslocal sqs create-queue --queue-name syncer --region us-east-1 &
      awslocal sqs create-queue --queue-name listener --region us-east-1
    ```

    **Output:**

    ```
    ➜  ReachPilot-AI git:(main) ✗ awslocal sqs create-queue --queue-name launcher --region us-east-1
          awslocal sqs create-queue --queue-name follower --region us-east-1
          awslocal sqs create-queue --queue-name linker --region us-east-1
          awslocal sqs create-queue --queue-name syncer --region us-east-1
    {
        "QueueUrl": "http://sqs.us-east-1.localhost.localstack.cloud:4566/000000000000/launcher"
    }
    {
        "QueueUrl": "http://sqs.us-east-1.localhost.localstack.cloud:4566/000000000000/follower"
    }
    {
        "QueueUrl": "http://sqs.us-east-1.localhost.localstack.cloud:4566/000000000000/linker"
    }
    {
        "QueueUrl": "http://sqs.us-east-1.localhost.localstack.cloud:4566/000000000000/syncer"
    }
    ```

    If for some reason the commands fail saying that it cannot connect to LocalStack (`cannot connect to http://localhost:4566`) try to start LocalStack again with `localstack start -d` and run the commands again. If it keeps going down try to run LocalStack with `localstack start` to see the runtime logs and check what is happening and why it's going down.

    **To verify that the queues exist, run the following command:**

    ```
      awslocal sqs list-queues --region us-east-1
    ```

    **Output (You should see all 10 queues):**

    ```
    ➜  ReachPilot-AI git:(main) ✗ awslocal sqs list-queues --region us-east-1
    {
        "QueueUrls": [
            "http://sqs.us-east-1.localhost.localstack.cloud:4566/000000000000/launcher",
            "http://sqs.us-east-1.localhost.localstack.cloud:4566/000000000000/follower",
            "http://sqs.us-east-1.localhost.localstack.cloud:4566/000000000000/linker",
            "http://sqs.us-east-1.localhost.localstack.cloud:4566/000000000000/syncer",
            "http://sqs.us-east-1.localhost.localstack.cloud:4566/000000000000/listener"
        ]
    }
    ```

    If during startup you get an error that the port is already in use, stop LocalStack with `localstack stop` and run the above commands again. If during startup of the `queue-service` you get an error that some queues are missing, re-run the above commands.

1.  Start the app and all services

    Open 4 terminals in the root of the project (`ReachPilot-AI`) and run each set of commands in a separate terminal.

    **App:**

    ```
    cd app
    npm run dev:turbo
    ```

    ```
    ➜  app git:(main) ✗ npm run dev:turbo

    > @reachpilot-ai/app@1.0.0 dev:turbo
    > next dev --turbo

      ▲ Next.js 14.2.13 (turbo)
      - Local:        http://localhost:3000
      - Environments: .env

    ✓ Starting...
    ✓ Compiled in 200ms
    ✓ Ready in 977ms
    ```

    **Queue service:**

    ```
    cd services/queue-service
    npm run dev
    ```

    ```
    ➜  queue-service git:(main) ✗ npm run dev

    > @reachpilot-ai/queue-service@1.0.0 dev
    > tsx watch src/index.ts

    info: Starting linker consumer {"function":"start","location":"dr/services/queue-service/src/components/linker/consumer.ts:2","timestamp":"2024-10-03T10:45:01.622Z"}
    info: Linker consumer started {"function":null,"location":"dr/services/queue-service/src/components/linker/consumer.ts:2","timestamp":"2024-10-03T10:45:01.624Z"}
    info: Starting follower consumer {"function":"start","location":"dr/services/queue-service/src/components/follower/consumer.ts:2","timestamp":"2024-10-03T10:45:01.626Z"}
    info: Follower consumer started {"function":null,"location":"dr/services/queue-service/src/components/follower/consumer.ts:2","timestamp":"2024-10-03T10:45:01.627Z"}
    info: Starting launcher consumer {"function":"start","location":"dr/services/queue-service/src/components/launcher/consumer.ts:2","timestamp":"2024-10-03T10:45:01.627Z"}
    info: Launcher consumer started {"function":null,"location":"dr/services/queue-service/src/components/launcher/consumer.ts:2","timestamp":"2024-10-03T10:45:01.627Z"}
    ```

    **Email service:**

    ```
    cd services/email-service
    npm run dev
    ```

    ```
    ➜  email-service git:(main) ✗ npm run dev

    > @reachpilot-ai/email-service@1.0.0 dev
    > tsx watch src/index.ts

    info: Starting mailbox sync {"timestamp":"2024-10-02T16:11:33.174Z"}
    info: Server started on port 3001 {"timestamp":"2024-10-02T16:11:33.184Z"}
    info: Found 0 mailboxes {"timestamp":"2024-10-02T16:11:33.264Z"}
    info: Processed 0 mailboxes {"timestamp":"2024-10-02T16:11:33.265Z"}
    info: Finished syncing mailboxes {"durationMs":92,"timestamp":"2024-10-02T16:11:33.265Z"}
    ```

    **Sync service:**

    ```
    cd services/sync-service
    npm run dev
    ```

    ```
    ➜  sync-service git:(main) ✗ npm run dev

    > @reachpilot-ai/sync-service@1.0.0 dev
    > tsx watch src/index.ts

    info: Server started on port 3003 {"function":null,"location":"dr/services/sync-service/src/index.ts:2","timestamp":"2024-10-03T10:46:13.813Z"}
    ```

1.  Go to App Setup section
    #### IMPORTANT: To start using the app continue to the [App Setup section](#app-setup)
    -   The App Setup section includes instructions on setting up a user and all the data in the app to allow campaign creation and use of the app
    -   It's recommended to instead use the user with pre-existing data to quickly get started in the section [Log into an account with some test data](#log-into-an-account-with-some-test-data)

</details>

---

## App Setup

<details>
<summary>Click here to expand and see the details</summary>

You have 2 options.

1. Login using your own Gmail
    - via OAuth (Sign in with Google)
    - via username/pwd and use OTP
2. Login using test users and password (recommended, unless you are testing Google OAuth or OTP)

### Option 1 - Sign in via Google OAuth or Email/Password

**Registration is now open to all business emails!** No manual setup required - simply register with any business email address.

**Supported Registration Methods:**

-   **Google OAuth**: Automatically allowed for business emails (non-Gmail domains like `user@company.com`)
-   **Microsoft OAuth**: Automatically allowed for business emails (excludes free domains like outlook.com, hotmail.com)
-   **Email/Password**: Automatically allowed for business emails (validated during registration)

**Free email domains are blocked** to prevent spam - this includes Gmail, Outlook.com, Hotmail, Yahoo, etc.

1. Go to the Signin/Register page of the app (<a href="http://localhost:3000/signin" target="_blank">http://localhost:3000/signin</a>)
1. Choose your registration method:
    - **Google OAuth Sign in**: Click "Sign Up With Google" and go to step 5
    - **Microsoft OAuth Sign in**: Click "Sign Up With Outlook" and go to step 5
    - **Email/Password Sign in**: Click "Register" and continue with step 3 ![image](docs/images/login.png)
1. **For Email/Password Registration Only**: Enter your business email and password, then click "Register"
1. **For Email/Password Registration Only**: Get your OTP code from Supabase Inbucket:

    - Go to Supabase Inbucket (<a href="http://localhost:54324/monitor" target="_blank">http://localhost:54324/monitor</a>), make sure you're in the "Monitor" tab
    - Find the top-most entry which will be the email containing your OTP code
    - Copy the OTP code  
      ![image](docs/images/monitor.png)
    - Enter the OTP code from the email into the app and click log in  
      ![image](docs/images/otp.png)

1. Add your mailbox in the app using Outlook App Password or GMail App Password

    - Go to the Mailboxes page (<a href="http://localhost:3000/mailboxes" target="_blank">http://localhost:3000/mailboxes</a>)
    - Click on the "Add mailbox" button
    - NOTE: You can add either the mailbox you logged in with or any other email address
    - Follow the instructions to add a mailbox using Outlook App Password or GMail App Password
    - IMPORTANT:
        - Use either Outlook App password, Outlook OAuth, Gmail App Password or plain SMTP/IMAP, if you use Google OAuth without a business account (account with Google workspaces) syncing/sending emails won't work
    - After adding, verify that the mailbox is added by going to the Mailboxes page and seeing if your mailbox is in the list  
      ![image](https://github.com/user-attachments/assets/d16edc3b-8e17-4de6-8131-e9ef8b94fbc9)

1. Fill in the company information

    - Go to the Settings page (<a href="http://localhost:3000/settings" target="_blank">http://localhost:3000/settings</a>)
    - Go to the Company tab
    - Fill in "Company name", "Company website" and "Company address" fields and save at the bottom of the page (you can use "ReachPilot-AI" as the company)
    - You need to fill in only the required (red asterisk) fields  
       ![image](https://github.com/user-attachments/assets/ec28a9f9-dba1-4fb0-bc82-8a6f9b005fcb)

1. Create a sender persona

    - Go to the Settings page (<a href="http://localhost:3000/settings" target="_blank">http://localhost:3000/settings</a>)
    - Go to the Sender persona tab (right-most tab)
    - Fill in the sender persona information and save (you can use any information here, either use your own information or make something up)
    - Make sure that, at the bottom of the page, you select the mailbox that you've added in step 5
    - You need to fill in only the required (red asterisk) fields  
      ![image](https://github.com/user-attachments/assets/5e99dbc1-a79f-452e-8c37-a43e2bfb4d3a)

1. Then you should be able to create a campaign
    - NOTE: If you missed any of the above steps, after clicking on the 1-click campaign button, you will see a modal showing what you've missed so you can go back and fill in the missing information
    - Go to the Campaigns page (<a href="http://localhost:3000/campaigns" target="_blank">http://localhost:3000/campaigns</a>)
    - Click on the 1-click campaign button (first button)
    - Enter a url e.g. reachpilot.ai and then click Create
    - After the generation is complete, you should see the campaign  
      ![image](docs/images/campaigns.png)

### Option 2 - Use test users

There are two main scripts you'll use during development:

1. **delete_users.js** - Removes all non-protected user (ie test@email.com) and their associated data
2. **generate_sample_data.js** - Creates test users with different subscription tiers and sample data

### Running the Scripts to inject data

Before running the scripts, ensure your local Supabase instance is running:

```bash
# Ensure Supabase is running
npm run db:start

# Run from project root
cd db/scripts/scripts

# Delete non-protected users
node delete_users.js

# Generate sample data (with optional campaign generation)
node generate_sample_data.js
```

The `generate_sample_data.js` script now prompts whether you want to generate sample campaigns:

```
Do you want to generate sample campaigns? (y/N):
```

-   If you press Enter (default) or type anything other than 'y', it will skip campaign generation
-   Type 'y' to generate sample campaigns with all the related data

This is useful when you only need users with their subscription tiers and credits, but don't need the campaign data, which can significantly speed up the sample data generation process.

#### Default Test User (Nothing special)

`test@email.com` pwd: `123123` They are seeded directly by one of the migration SQL files from the beginning of the project. So we are not changing it for now. These users are not deleted by the `delete_uses.js` script. The database comes with a pre-configured protected user that has test data already set up:

-   **Email**: `test@email.com`
-   **Password**: `123123`
-   **Features**: 5 campaigns, 1000 emails with random statuses and sentiments, email activity events, 2 mailboxes, 2 sender personas and company details

This user is not deleted by the `delete_users.js` script and provides a baseline for testing. You can log in directly with this account to immediately start testing campaigns, emails and stats.

#### New Test Users

The `generate_sample_data.js` script creates the following users:

2. **Test Users by Subscription Tier (Complete List)**:

    - **Free Forever**:
        - `free_tier@test.com` - Has complete all the data set up for you to see the test campaign wizard without a setup popup blocking you.
        - `free_tier2@test.com` - Same as above but the company details is not filled out (so the popup will prevent you from creating campaigns)
        - `free_tier3@test.com` - - Same as above but the company details is not filled out (so the popup will prevent you from creating campaigns)
        - `free_tier4@test.com` - - Same as above but the company details is not filled out (so the popup will prevent you from creating campaigns)
    - **Starter Tier**:
        - `starter_tier@test.com` - Has complete all the data set up for you to see the test campaign wizard without a setup popup blocking you.
        - `starter_tier2@test.com` - - Same as above but the company details is not filled out (so the popup will prevent you from creating campaigns)
        - `starter_tier3@test.com` - - Same as above but the company details is not filled out (so the popup will prevent you from creating campaigns)
        - `starter_tier4@test.com` - Same as above but the company details is not filled out (so the popup will prevent you from creating campaigns)
    - **Pro Tier**:
        - `pro_tier@test.com` - Has complete all the data set up for you to see the test campaign wizard without a setup popup blocking you.
        - `pro_tier2@test.com` - Basic user without company details
        - `pro_tier3@test.com` - Basic user without company details
        - `pro_tier4@test.com` - Basic user without company details

All sample users have the password `123123` for easy testing.

# Roles

The script also adds each of these users to other's workspace as viewers or owners or managers.

### Company Profiles

Only the first user of each tier has detailed company information:

-   **TechStartup Inc.** (`free_tier@test.com`) - A bootstrapped software company building developer tools for SMBs
-   **GrowthMarket Solutions** (`starter_tier@test.com`) - A mid-sized B2B marketing agency
-   **Enterprise Solutions Global** (`pro_tier@test.com`) - A large enterprise software company

The company profiles include detailed fields such as:

-   Company overview and description
-   Product offerings
-   Competitive advantages
-   Target buyers and users
-   Industry information
-   Social media links

### Additional Sample Data

The script also generates:

-   Workspaces for each user
-   Seller personas and mailboxes
-   Sample campaigns and contacts
-   Email templates and activity data

### Differences Between User Tiers

Each user tier has different subscription features:

-   **Free Forever**: Limited features and credits
-   **Starter Tier**: Moderate features and credits
-   **Pro Tier**: Full access to all features and maximum credits

Company profiles also differ in size and complexity:

-   Free Forever users have startup profiles with simpler data
-   Starter tier users have mid-market business profiles
-   Pro tier users have enterprise-level company profiles with more complex data

### Protected Users

The `delete_users.js` script will not delete users listed in the `PROTECTED_USERS` array (`test@email.com` and `test1@email.com`). This ensures you always have baseline test accounts.

</details>

## Using Different LLM Models for Email Generation

You can now specify different OpenAI models when generating test emails. Here are the ways to configure the model:

### 1. Environment Variable

Set the `OPENAI_MODEL` environment variable to your preferred model:

```bash
# .env file or environment
OPENAI_MODEL=gpt-4o
```

### 2. API Request

When generating a test email through the API, you can specify the model in the request body:

```typescript
// Example client-side code
const response = await fetch(
    `/api/campaigns/${campaignId}/emailPrompts/${promptId}/testEmail`,
    {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            testPromptId: "test-prompt-id",
            job_title: "CEO",
            emailType: "send_email_1",
            modelName: "gpt-4o", // Specify any OpenAI model here
        }),
    },
);
```

### 3. Function Calls

When calling the functions directly in code:

```typescript
// Using the generateEmail function directly
const email = await generateEmail(emailOptions, "gpt-4o");

// Using the controller
const result = await controller.generateTestEmail({
    campaignId,
    workspaceId,
    testPromptId,
    job_title,
    emailType,
    modelName: "gpt-4o", // Optional parameter
});
```

The system will use models in this order of precedence:

1. The explicitly provided modelName in the function call
2. The OPENAI_MODEL environment variable
3. The default "gpt-4o-mini" model

## Use remote instance of Supabase

<details>
<summary>Click here to expand and see the details</summary>

You may want to use a remote instance of Supabase if you have a weaker machine or you want to avoid setting up Supabase locally. If so follow the steps below:  
NOTE: If you're using a remote instance of Supabase, you won't be able to use Google OAuth for signing in (although it will work for adding a new mailbox) unless you create an app yourself in Google Cloud Console and use it

1. Create a free instance of Supabase at <a href="https://supabase.com" target="_blank">https://supabase.com</a>

    - Create a new project in a location close to you (for less latency)
    - Make sure you store your password because it will be used in step 6 to link the CLI to the project

1. Copy the URL, `anon_key` and `service_role_key` from the project settings ![image](https://github.com/user-attachments/assets/be163cd2-1a72-46bc-8ba1-ee0bb17f4f93)

1. Paste URL in all `.env` files:

    - `app/.env` - `NEXT_PUBLIC_SUPABASE_URL`
    - `db/.env` - `SUPABASE_URL`
    - `services/email-service/.env` - `SUPABASE_URL`
    - `services/queue-service/.env` - `SUPABASE_URL`
    - `services/sync-service/.env` - `SUPABASE_URL`

1. Paste `anon_key` in all `.env` files:

    - `app/.env` - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

1. Paste `service_role_key` in all `.env` files:

    - `app/.env` - `SUPABASE_SERVICE_ROLE_KEY`
    - `db/.env` - `SUPABASE_SERVICE_ROLE_KEY`
    - `services/email-service/.env` - `SUPABASE_SERVICE_ROLE_KEY`
    - `services/queue-service/.env` - `SUPABASE_SERVICE_ROLE_KEY`
    - `services/sync-service/.env` - `SUPABASE_SERVICE_ROLE_KEY`

1. Link your Supabase CLI to the remote project

    ```
    supabase link --project-ref <project-ref>
    ```

    - Choose your project (your instance of Supabase)
    - Enter the password you set in step 1

1. Migrate the database

    ```
    npm run db:migrate-up:linked
    ```

    If you get an error with the migration (e.g. some table exists or some migrations are already applied), try running `npm run db:reset:linked`

1. Set up Google OAuth

    - In the Supabase cloud instance, in the sidebar go to "Authentication"
    - Go to the "Providers" tab
    - Click on "Google"
    - Fill in the "Client ID" and "Client Secret"
        - You can find the Client ID in `app/.env` in the `NEXT_PUBLIC_GOOGLE_ID` field
        - You can find the Client Secret in `app/.env` in the `GOOGLE_SECRET` field
    - Click on the "Save" button
    - Go to "URL Configuration" tab
    - Fill in the Site URL with `http://localhost:3000` or whatever you've set the `APP_URL` to in `app/.env`
    - Click on the "Save" button
    - Add Redirect URLs by clicking on Add URL button and entering:
        - `http://localhost:3000/*`
        - or the APP_URL if you've changed it in `app/.env`
    - Click on the "Save" button

</details>

---

## Developer Contribution and Workflows

<details>
<summary>Click here to expand and see the details</summary>

There are 4 active branches:

-   `main` - stable branch
-   `dev` - testing branch (<a href="https://dev.reachpilot.ai" target="_blank">https://dev.reachpilot.ai</a>; auto-deploying)
-   `demo` - branch for showcasing to other customers (<a href="https://demo.reachpilot.ai" target="_blank">https://demo.reachpilot.ai</a>; auto-deploying)
-   `prod` - production branch that has all live code, all must be perfectly working BEFORE pushing to this branch (<a href="https://app.reachpilot.ai" target="_blank">https://app.reachpilot.ai</a>; auto-deploying)

Note: Before contributing, please read the [Additional Docs and FAQs](#additional-docs-and-faqs)

### Development Workflow

Before diving into specific scenarios, here are quick solutions for common issues you might encounter:

#### Quick Solutions for Common Issues

-   **Port Conflicts**: Run `npm run db:stop` and try again
-   **Database Won't Start**: Try `docker compose down -v` to remove volumes and start fresh
-   **Migration Failures**: Check Supabase logs with `npm run db:logs`
-   **Authentication Issues**: Verify your `.env` file has the correct keys
-   **Docker Version Mismatches**: Run `docker compose down -v` followed by `npm run db:start`

For more detailed solutions and specific scenarios, refer to the sections below:

#### Scenario 1: Database Issues

If you encounter database-related issues (wrong schema, missing tables, etc.):

```bash
# Reset the database to a clean state
npm run db:reset

# Then reapply all migrations
npm run db:migrate-up

If you get any errors:
cd db && npm run db:migrate-up -- --include-all
```

#### Scenario 2: Frontend Dependencies Issues

If you're experiencing missing dependencies or need to install new ones:

```bash
# Install dependencies inside the app container
docker-compose exec app npm install

# Rebuild the app container to ensure changes are properly integrated
docker-compose build app

# Restart the services
docker-compose up
```

#### Scenario 3: Debugging

When you need to debug issues or check logs:

```bash
# View real-time logs from the app
docker-compose logs -f app

# View logs from all services
docker-compose logs -f

# View logs from a specific service (e.g., email-service)
docker-compose logs -f email-service
```

#### Scenario 4: Code Changes

After making changes to the code:

1. For frontend (app) changes:

    - The changes will automatically be reflected due to hot-reloading
    - If changes aren't showing up, try:
        ```bash
        docker-compose restart app
        ```

2. For backend service changes:

    ```bash
    # Rebuild the affected service
    docker-compose build [service-name]

    # Restart all services
    docker-compose up
    ```

###% Scenario 6: Switching Branches

When switching between branches that have different features, dependencies, or database schemas, follow these steps to ensure a clean transition:

1. **Stop All Services**

    ```bash
    docker compose down           # If running in Docker
    # OR
    Ctrl+C in each terminal      # If running services natively
    ```

2. **Clean Up Dependencies**

    ```bash
    npm clean-install            # Remove node_modules and reinstall all dependencies
    # OR for a complete cleanup
    rm -rf **/node_modules      # Remove all node_modules folders
    npm install                 # Reinstall dependencies
    ```

3. **Update Database**

    ```bash
    npm run db:reset            # Reset and recreate database with latest schema
    # OR for remote Supabase
    npm run db:reset:linked
    ```

4. **Rebuild Docker Images** (if using Docker)

    ```bash
    docker compose build --no-cache    # Force rebuild all services
    ```

5. **Start Services**
    ```bash
    docker compose up           # Start in interactive mode
    # OR
    docker compose up -d        # Start in detached mode
    ```

### Scenarion 7: Handling local Supabase version updates (e.g. Going from _local_ Supabase v1.x to v2.x)

When the project updates its Supabase CLI version (in package.json), it may deploy a new version of the Supabase Docker image. Follow these steps to ensure a smooth transition:

1. **Update Global Supabase CLI**

    ```bash
    npm install -g supabase    # Update global Supabase CLI
    supabase --version        # Verify you have the latest version
    ```

2. **Stop Current Services**

    ```bash
    npm run db:stop              # Stop Supabase services
    docker compose down          # Stop other services if running
    ```

3. **Clean Up Docker Resources**

    ```bash
    docker compose down -v       # Remove volumes to ensure clean state
    docker system prune -f      # Remove unused Docker resources
    ```

4. **Update Project Dependencies**

    ```bash
    npm install                 # Update all dependencies including Supabase CLI
    cd db && npm install       # Ensure db package has latest dependencies
    cd ..                      # Return to root directory
    ```

5. **Reset and Initialize Database**

    ```bash
    npm run db:reset           # This will:
                              # 1. Stop existing services
                              # 2. Remove existing data
                              # 3. Start fresh instance

    npm run db:migrate-up

    If you get any errors like: Found local migration files to be inserted before the last migration on remote database.
    cd db && npm run db:migrate-up -- --include-all     # Apply all migrations to get schema back
    ```

6. **Verify Database Setup**

    ```bash
    npm run db:status         # Check database status
    npm run db:start         # Start Supabase services if not already started
    ```

7. **Start All Services**

    ```bash
    docker compose up        # Start all services and watch logs
    # OR if you prefer detached mode
    docker compose up -d     # Start all services in the background
    ```

8. **Verify Everything is Running**

    ```bash
    # Check if all services are running
    docker compose ps

    # Check database connectivity
    npm run db:status

    # Check if migrations are up to date
    npm run db:migrate-up

    # If you get any errors like: Found local migration files to be inserted before the last migration on remote database.
    cd db && npm run db:migrate-up -- --include-all
    ```

**Note**: After these steps, your database should be back to the same schema state as before, but running on the latest Supabase version. All tables, functions, and migrations will be restored through the migration files.

### Scenario 8: Workflow for making feature changes

1. Check out from `dev` branch
1. Make changes in the code
    - If you're making changes to the database schema, make sure you've generated the types (`npm run db:types`) and created migrations (`npm run db:migrate <migration-name>`)
    - Refer to readmes in `docs/` for more information on making changes to the project
1. Make sure that there are no lint errors (`npm run lint`) and that there are no type errors (`npm run ts`)
1. Once done, push your branch to remote
    - Before pushing, make sure you've got the latest changes from `dev` by merging from `dev` to your branch and then test your feature again if there are changes
1. Open a PR into `dev` and merge it (assuming you've checked out from `dev`)
    - `dev` is automatically deployed to <a href="https://dev.reachpilot.ai" target="_blank">https://dev.reachpilot.ai</a>, the process takes about 10-15 minutes
1. Test that the feature fully works in the `dev` environment (<a href="https://dev.reachpilot.ai" target="_blank">https://dev.reachpilot.ai</a>)
    - If the feature doesn't work live, go back to your branch and fix the issue and re-merge into `dev`
1. If the feature works, open a PR from your branch into `main` and then wait for a review & merge
1. After the PR is merged, it will be merged into `staging` for final testing, and after that to `prod`

### Scenario 9: Workflow for making hotfixes in production

1. Check out from `prod` branch
2. Make changes in the code
    - If you're making changes to the database schema, make sure you've generated the types (`npm run db:types`) and created migrations (`npm run db:migrate <migration-name>`)
    - Refer to readmes in `docs/` for more information on making changes to the project
3. Make sure that there are no lint errors (`npm run lint`) and that there are no type errors (`npm run ts`)
    - Important: Make sure that the fix works BEFORE pushing to production
4. Once done, push your branch to remote
    - Before pushing, make sure you've got the latest changes from `prod` by merging from `prod` to your branch and then test your feature again if there are changes
5. Open a PR into `prod` and wait for a review
    - `prod` is automatically deployed to <a href="https://app.reachpilot.ai" target="_blank">https://app.reachpilot.ai</a>, the process takes about 10-15 minutes
6. Once merged and deployed, test the hotfix in production

### Scenario 10: Restarting Everything After Machine Restart

When your machine restarts, you'll need to start all services again in the correct order:

1. **Start Docker Desktop**

    - Make sure Docker Desktop is running first
    - Wait until Docker Desktop is fully started

2. **Start Supabase**

    ```bash
    npm run db:start              # Start Supabase services
    supabase status             # Verify Supabase is running
    ```

3. **Start LocalStack and Create Required Queues**

    ```bash
    # Start LocalStack
    localstack start -d          # Start LocalStack in detached mode

    # Wait a few seconds for LocalStack to fully start
    sleep 5

    # Create required queues (IMPORTANT: These queues are required for the app to work)
    awslocal sqs create-queue --queue-name launcher --region us-east-1
    awslocal sqs create-queue --queue-name follower --region us-east-1
    awslocal sqs create-queue --queue-name linker --region us-east-1
    awslocal sqs create-queue --queue-name syncer --region us-east-1

    # Verify queues are created successfully
    awslocal sqs list-queues --region us-east-1
    # You should see all 4 queues listed in the output
    ```

4. **Start All Services**

    ```bash
    docker compose up           # Start and watch all services
    # OR
    docker compose up -d        # Start in background
    ```

5. **Verify Everything is Running**

    ```bash
    # Check all Docker services
    docker compose ps

    # Check Supabase status
    supabase status

    # Check LocalStack status and queues
    localstack status
    awslocal sqs list-queues --region us-east-1  # Verify queues exist

    # Check queue-service logs for successful connection
    docker compose logs queue-service | grep "consumer started"
    ```

**Important Notes about LocalStack Queues:**

-   The queues must be created manually after each machine restart
-   If you see errors about missing queues in the queue-service logs, run the queue creation commands again
-   These queues are essential for the application's messaging system
-   The queues persist only until LocalStack is stopped or your machine is restarted

**Note**: If you're running services natively (not in Docker), start each service in separate terminals:

```
</details>
```
