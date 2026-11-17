# Deployment

The app and services are hosted on AWS.  
The database is hosted on Supabase Cloud.

After code is merged into `dev`, `demo`, `staging` or `prod` branch, a Github action will deploy the app/services to the respective environment on AWS.

The app and app services are deployed on AppRunner.

Queues are created on AWS SQS.  
Queue names are:

-   `launch-campaigns`
-   `link-email-replies`
-   `follow-email-replies`

## Migrations

Migrations on deployed databases are also done by Github actions but have to be triggered manually for each branch.

To do that go to "Actions" tab in Github, find the workflow "Database - Migrate Supabase schema" and run it for the branch you have deployed.

## Adding environment variables

1. Open AWS App Runner
2. Open the app
3. Click on configuration
4. Click on "Edit" under "Configure service" section
5. Edit environment variables
6. Click "Save"

![Image](https://github.com/user-attachments/assets/8f95e660-654f-4451-9f6f-cc421d749a15)  
![Image](https://github.com/user-attachments/assets/7b3a94da-d2f0-48e0-8bb0-ad511da9a1bf)  
![Image](https://github.com/user-attachments/assets/331708e3-e75f-4c12-9821-52f115b0d58a)
