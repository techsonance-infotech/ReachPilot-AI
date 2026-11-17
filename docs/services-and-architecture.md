# Project Structure

-   `app/` - Next.js frontend & backend browser application (`Next.js`)
-   `services/` - Backend microservices
    -   `queue-service/` - Processes emails, launches campaigns (`Node.js`)
    -   `email-service/` - Syncs and sends out emails, tracks email opens and clicks (`Node.js`)
    -   `sync-service/` - Syncs all data from Salesforce and Hubspot to the database (`Node.js`)
-   `db/` - Database schemas, models and migrations (`Typescript` & `Supabase`)

All services and the app share the same database.

# Interactions

The app allows interaction with the user (browser app).  
Its main purpose is to allow users to manage their information, connections, campaigns, etc.

All background processes happen in the other services.

Communication between the app and services is done using queues (AWS SQS).

# Services

## Email Service

It has the following functions:

-   Sync emails
-   Send emails
-   Track email opens and clicks

The Node.js app is split into two main parts:

-   Two CRON jobs
    -   One that syncs emails from all mailboxes in the database into the database
    -   One that sends out scheduled emails in the database
-   Express server
    -   API to handle email tracking
        -   Unsubscribe
        -   Link click
        -   Open email

NOTE: if `NODE_ENV=production`, the cron job is enabled, otherwise (when developing locally) it's disabled and emails will be scheduled/synced only on startup of the service.  
In production, the cron job is triggered every minute to both send and sync emails.  
In development, syncing and sending is done on startup of the service.

### Syncing emails

When the CRON job is due to run, it will:

1.  Get all mailboxes in the database
1.  For each mailbox, fetch new emails from the inbox
1.  Save them in the database
1.  After saving, it will publish the email ids to an SQS queue to process the emails (see [Processing received/synced emails](#Processing-received-synced-emails-Linker))

### Sending emails

When the CRON job is due to run, it will:

1.  Get all scheduled emails in the database (`emails.status = 'scheduled' AND emails.scheduled_at <= NOW() AND campaigns.status = 'Active'`)
1.  Send them using the mailbox's settings

## Queue Service

It has the following functions:

-   Process received emails
-   Process campaign emails
-   Launch campaigns

For each of the above functions, there's an SQS queue created and a consumer in the app set up.

### Launching campaigns (Launcher)

After a user launches a campaign (starts the campaigns) in the app, an SQS message with the campaign ID is sent to launcher SQS queue.

Once the message is received:

1. Get the campaign
1. Get all the contacts in the campaign
    - Users can either use Apollo contacts or use their own contacts from a list
    - Apollo contacts
        - Get the contacts from Apollo based on search criteria in campaign settings
        - Once a list of people is fetched they need to be enriched (their email address needs to be fetched)
        - The enriched contacts are then saved in the database
    - Own contacts
        - Get the contacts from the database
        - Enrich the contacts whose email is missing
1. All emails for all contacts are then generated
    - Generate the schedule for all emails for all contacts (4 emails per contact)
    - Generate the email content for all emails
    - Save everything to the database

### Processing received/synced emails (Linker)

1. When a queue message is received to process a campaign email, the service tries to match it with an email from an existing campaign and/or contact.
1. It matches it by comparing email headers (`references`, `in-reply-to`) or by comparing the subjects.
1. If a match is found, it will connect the emails to a campaign and contact. If it found a match it will also send the id of the email to the follower SQS queue. (see [Following up on processed emails](#Following-up-on-processed-emails-follower))

### Following up on processed emails (Follower)

When an email is processed, there are certain conditions under which we might want to follow up on it.

The service first prompts the email to the LLM to determine the sentiment of the email

-   Positive
    -   This service will create a system email to be sent to the owner of the campaign
    -   All future emails related to the contact in this campaign will be cancelled
-   Neutral
    -   This service will create a system email to be sent to the owner of the campaign
    -   All future emails related to the contact in this campaign will be cancelled
-   Negative
    -   This service will create a system email to be sent to the owner of the campaign
    -   All future emails related to the contact in this campaign will be cancelled
-   Out of office
    -   An email will be created as a followup email to the contact's return
    -   It will be scheduled to be sent after the user's return
    -   All future emails related to the contact in this campaign will also be delayed to after the user's return
-   Unsubscribe
    -   The contact is marked as unsubscribed
    -   All future emails related to the contact in this campaign will be cancelled
-   Bounced
    -   The contact is marked as bounced
    -   All future emails related to the contact in this campaign will be cancelled

## Sync Service

It has the following functions:

-   Sync Hubspot contacts and lists
-   Sync Salesforce campaigns and campaign members

The Node.js app has a CRON job which does the following:

1. Get all integration information from the database
1. For each integration, fetch the data and save it to the database
    - It also updates/deletes/modifies for any changes

In production, the sync services runs two CRON jobs every day at midnight:

-   One that syncs Hubspot data
-   One that syncs Salesforce data

In development, the sync service ONLY syncs during startup.

It also hosts an API server to trigger a sync for a specific integration - when a user adds an integration, a call is made to this API to trigger a sync.
