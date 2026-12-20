#!/usr/bin/env bash

set -euo pipefail

export AWS_PAGER=""

REGION="eu-north-1"

CONFIG_DIR="$HOME/.config/campusboard-s3"

umask 077

mkdir -p "$CONFIG_DIR"

# Get current AWS identity

CALLER_ARN=$(aws sts get-caller-identity \
  --region "$REGION" \
  --query Arn \
  --output text)

ACCOUNT_ID=$(aws sts get-caller-identity \
  --region "$REGION" \
  --query Account \
  --output text)

echo "AWS Account: $ACCOUNT_ID"
echo "AWS Region: $REGION"

# Verify IAM user
# Verify authenticated AWS role

if [[ "$CALLER_ARN" != "arn:aws:sts::${ACCOUNT_ID}:assumed-role/AccountFullAccessRole/"* ]]; then
  echo "Unexpected AWS identity."
  exit 1
fi

CALLER_ARN="arn:aws:iam::${ACCOUNT_ID}:role/managed/AccountFullAccessRole"

# Prevent duplicate setup

if [[ -f "$CONFIG_DIR/bucket" ]]; then
  echo "Existing or incomplete S3 setup detected."
  exit 1
fi

# Generate unique names

SUFFIX=$(cut -c1-12 /proc/sys/kernel/random/uuid)

BUCKET_NAME="campusboard-resumes-$SUFFIX"

ROLE_NAME="CampusBoardResume-$SUFFIX"

echo "Bucket: $BUCKET_NAME"
echo "Role: $ROLE_NAME"

echo "AWS storage and request charges may apply."

read -rp "Type CREATE to continue: " CONFIRM

if [[ "$CONFIRM" != "CREATE" ]]; then
  echo "Cancelled."
  exit 1
fi

# Save configuration

echo "$BUCKET_NAME" > "$CONFIG_DIR/bucket"

echo "$ROLE_NAME" > "$CONFIG_DIR/role"

echo "$ACCOUNT_ID" > "$CONFIG_DIR/account"

# Create S3 bucket

aws s3api create-bucket \
  --bucket "$BUCKET_NAME" \
  --region "$REGION" \
  --create-bucket-configuration LocationConstraint="$REGION" \
  --object-ownership BucketOwnerEnforced

echo "S3 bucket created successfully."

# Block public access

aws s3api put-public-access-block \
  --bucket "$BUCKET_NAME" \
  --region "$REGION" \
  --public-access-block-configuration \
  'BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true'

echo "Public access blocked."

# Create IAM trust policy

cat > "$CONFIG_DIR/trust.json" <<EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "AWS": "$CALLER_ARN"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
EOF

# Create restricted S3 permissions

cat > "$CONFIG_DIR/access.json" <<EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject"
      ],
      "Resource": "arn:aws:s3:::$BUCKET_NAME/resumes/*"
    }
  ]
}
EOF

# Create IAM role

aws iam create-role \
  --role-name "$ROLE_NAME" \
  --assume-role-policy-document \
  "file://$CONFIG_DIR/trust.json" \
  --query Role.Arn \
  --output text

# Attach permissions

aws iam put-role-policy \
  --role-name "$ROLE_NAME" \
  --policy-name CampusBoardResumeAccess \
  --policy-document "file://$CONFIG_DIR/access.json"

echo "--------------------------------"
echo "S3 setup completed successfully"
echo "Bucket: $BUCKET_NAME"
echo "Region: $REGION"
echo "Role: $ROLE_NAME"
echo "--------------------------------"