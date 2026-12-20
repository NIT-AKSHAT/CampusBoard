#!/usr/bin/env bash

set -euo pipefail

export AWS_PAGER=""

REGION="eu-north-1"

CONFIG_DIR="$HOME/.config/campusboard-s3"

# Verify setup

if [[ ! -f "$CONFIG_DIR/bucket" ]]; then
  echo "Run S3/setup.sh first"
  exit 1
fi

BUCKET_NAME=$(cat "$CONFIG_DIR/bucket")

ROLE_NAME=$(cat "$CONFIG_DIR/role")

ACCOUNT_ID=$(cat "$CONFIG_DIR/account")

# Verify Docker image

docker image inspect campusboard:s3 > /dev/null

# Prevent duplicate container

if docker container inspect campusboard-s3 \
  > /dev/null 2>&1; then

  echo "Container campusboard-s3 already exists."
  echo "Stop it before starting again."
  exit 1

fi

echo "Generating temporary AWS credentials..."

# Assume restricted IAM role

CREDENTIALS=$(aws sts assume-role \
  --region "$REGION" \
  --role-arn "arn:aws:iam::$ACCOUNT_ID:role/$ROLE_NAME" \
  --role-session-name CampusBoardSession \
  --duration-seconds 3600 \
  --query 'Credentials.[AccessKeyId,SecretAccessKey,SessionToken,Expiration]' \
  --output text)

read -r AWS_ACCESS_KEY_ID \
  AWS_SECRET_ACCESS_KEY \
  AWS_SESSION_TOKEN \
  EXPIRATION <<< "$CREDENTIALS"

unset CREDENTIALS

export AWS_ACCESS_KEY_ID

export AWS_SECRET_ACCESS_KEY

export AWS_SESSION_TOKEN

echo "Temporary credentials generated."
echo "Expiration: $EXPIRATION"

# Run Docker container

docker run -d \
  --rm \
  --name campusboard-s3 \
  --env-file backend/.env \
  -e AWS_ACCESS_KEY_ID \
  -e AWS_SECRET_ACCESS_KEY \
  -e AWS_SESSION_TOKEN \
  -e AWS_REGION="$REGION" \
  -e S3_BUCKET="$BUCKET_NAME" \
  -e NODE_ENV=production \
  -e PORT=3001 \
  -e FRONTEND_URL=http://localhost:8081 \
  -p 127.0.0.1:8081:3001 \
  campusboard:s3

echo "Checking application health..."

for attempt in {1..30}; do

  if curl -fsS http://localhost:8081/api/health 2>/dev/null; then

    echo
    echo "CampusBoard running successfully."
    echo "Open http://localhost:8081"

    exit 0

  fi

  sleep 2

done

echo "Health check failed."

exit 1