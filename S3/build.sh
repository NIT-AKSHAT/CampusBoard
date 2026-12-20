#!/usr/bin/env bash

set -euo pipefail

echo "Starting CampusBoard Docker build..."

# Check required files

if [[ ! -f "backend/.env" ]]; then
  echo "Backend .env file missing"
  exit 1
fi

if [[ ! -f "frontend/.env" ]]; then
  echo "Frontend .env file missing"
  exit 1
fi

if [[ ! -f "Dockerfile" ]]; then
  echo "Dockerfile missing"
  exit 1
fi

if [[ ! -f "backend/resumes.js" ]]; then
  echo "Resume API file missing"
  exit 1
fi

# Check environment file exclusions

if ! grep -Eq '^\*\*/\.env\*?[[:space:]]*$' .dockerignore; then
  echo "Check .dockerignore environment exclusions"
  exit 1
fi

# Read Clerk publishable key

CLERK_PUBLIC_KEY=$(
  sed -n 's/^VITE_CLERK_PUBLISHABLE_KEY=//p' frontend/.env |
  head -n 1 |
  tr -d "\r\"'"
)

if [[ "$CLERK_PUBLIC_KEY" != pk_* ]]; then
  echo "Clerk publishable key missing or invalid"
  exit 1
fi

echo "Clerk publishable key loaded."

# Build Docker image

docker build \
  --platform linux/amd64 \
  --build-arg VITE_CLERK_PUBLISHABLE_KEY="$CLERK_PUBLIC_KEY" \
  -t campusboard:s3 .

echo "Docker image built successfully."

docker images campusboard