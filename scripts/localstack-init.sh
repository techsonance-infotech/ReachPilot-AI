#!/bin/sh
echo "Initializing localstack SQS"

awslocal sqs create-queue --queue-name launcher &
awslocal sqs create-queue --queue-name follower &
awslocal sqs create-queue --queue-name linker &
awslocal sqs create-queue --queue-name syncer &
awslocal sqs create-queue --queue-name perplexity &
awslocal sqs create-queue --queue-name enrich_people &
awslocal sqs create-queue --queue-name search_organizations &
awslocal sqs create-queue --queue-name search_people &
awslocal sqs create-queue --queue-name listener