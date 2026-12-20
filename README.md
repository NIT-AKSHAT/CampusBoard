# CampusBoard

**Campus placement portal for students and recruiters**

Students can search openings, check minimum CGPA requirements, apply for jobs and track decisions. Recruiters can publish openings, review applicants and accept or reject applications. The portal runs locally in Docker and uses a private Amazon S3 bucket for PDF resumes.

[Quick start](#quick-start) · [Resume access](#resume-access) · [Docker and S3](#docker-and-s3) · [Troubleshooting](#troubleshooting)

## Features

| Students | Recruiters |
| --- | --- |
| Search by job title or company and filter by location | Create and manage job postings |
| Save a branch and CGPA in a student profile | Set a minimum CGPA for each opening |
| Upload or replace a PDF resume | Download resumes for applicants to their own jobs |
| Track pending, accepted and rejected applications | Review applicants and update application status |

The Express API checks CGPA when a student applies. A unique index on the student and job IDs prevents duplicate applications.

## Architecture

```mermaid
flowchart TD
    Browser[Student or recruiter] --> UI
    subgraph Docker [Local Docker container]
        UI[React and Tailwind CSS] -->|/api| API[Express and Node.js]
    end
    UI -->|Sign in| Clerk[Clerk]
    API -->|Verify session| Clerk
    API -->|Profiles, jobs and applications| DB[(MongoDB Atlas)]
    API -->|PDF upload and download| S3[(Private Amazon S3 bucket)]
```

A multi-stage Docker build compiles the Vite frontend and copies the generated files into the Express image. Express serves the frontend and the API on the same origin. The container listens on port 3001, mapped to localhost port 8081 for the S3 configuration.

## Resume access

| Method and path | Access | Behavior |
| --- | --- | --- |
| `GET /api/health` | Public | Returns API status |
| `PUT /api/resumes/me` | Signed-in student | Receives a raw PDF body, up to 5 MB |
| `GET /api/resumes/applications/:id` | Recruiter who owns the job | Looks up the application and returns the student's current PDF as an attachment |

Clerk identifies the signed-in user. The backend assigns the recruiter role when the Clerk user ID matches `RECRUITER_CLERK_ID`. Other users receive the student role.

The backend derives the S3 key from the student's MongoDB ID, using `resumes/<studentId>.pdf`. A new upload replaces the previous file. **Earlier applications also show the latest resume.** The browser sends requests through the API and receives no AWS credentials.

The upload handler checks the size, content type and PDF header. These checks do not scan for malware. Use sample documents for demonstrations until file scanning and retention controls are in place.

## Quick start

Prerequisites include Git, Node.js 24 with npm, a MongoDB Atlas connection and a Clerk application. For the S3 configuration, also install Docker, Bash and AWS CLI v2. On Windows, use PowerShell for npm and Ubuntu WSL for the scripts.

### 1. Clone and install

```powershell
git clone https://github.com/NIT-AKSHAT/CampusBoard.git
cd CampusBoard
npm --prefix backend ci
npm --prefix frontend ci
```

### 2. Configure the environment

Create `backend/.env` with your local values. Use the Clerk user ID of the designated recruiter.

```dotenv
PORT=3001
MONGODB_URI=your_atlas_connection_string
CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
RECRUITER_CLERK_ID=your_recruiter_user_id
FRONTEND_URL=http://localhost:5173
```

Create `frontend/.env` with the publishable key from the same Clerk application.

```dotenv
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_API_URL=http://localhost:3001/api
```

Keep both files out of Git and the Docker build context. Only public configuration belongs in variables prefixed with `VITE_`. Allow your current IP in MongoDB Atlas network access.

### 3. Run in development

Run these commands in separate terminals from the project root.

```powershell
npm --prefix backend run dev
```

```powershell
npm --prefix frontend run dev
```

Open [CampusBoard](http://localhost:5173). This configuration supports local development without S3. Resume operations require the storage configuration below.

## Docker and S3

Run the following commands from the repository root in Bash. For a Windows checkout at `D:\CampusBoard`, use `cd /mnt/d/CampusBoard` in WSL.

### 1. Build the image

```bash
bash S3/build.sh
```

The script builds `campusboard:s3` for Linux AMD64 using the Clerk publishable key. The Dockerfile sets the frontend API path to `/api`.

### 2. Provision storage once

Check which account the AWS CLI is using. If credentials are missing, sign in with an authorized IAM user using `aws login --remote --region eu-north-1` and repeat the identity check.

```bash
aws sts get-caller-identity --region eu-north-1
```

Review [setup.sh](S3/setup.sh) before running it. The script expects an IAM user with permission to create the bucket, configure public access blocks, create the IAM role and attach an inline policy. The caller must be able to assume the role. Storage and requests can incur [S3 charges](https://aws.amazon.com/s3/pricing/).

```bash
bash S3/setup.sh
```

Check the account and resource names before entering `CREATE`. The script creates a private bucket in Stockholm, blocks public access and limits the application role to reading and writing objects under `resumes/`. It stores resource names and policy files under `~/.config/campusboard-s3/` in WSL. Skip this step if setup already succeeded.

### 3. Start the container

```bash
bash S3/run.sh
```

Open [CampusBoard with S3](http://localhost:8081). The script passes temporary role credentials to the container at runtime and overrides `FRONTEND_URL` for port 8081. Keep Docker inspection output private because it can contain credentials.

**Session renewal** — The demo requests a one-hour role session. To refresh it, stop the running demo container and start a new one. If it has already stopped, run only the second command.

```bash
docker stop campusboard-s3
bash S3/run.sh
```

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Vite cannot resolve the resume component | Check the exact path and capitalization of `frontend/src/components/Resume.jsx`. |
| A shell script exits immediately | Check file sizes with `wc -c S3/*.sh` and save Bash files with LF line endings. |
| Setup reports an existing configuration | Inspect the saved names in WSL and the corresponding resources in AWS. A failed setup can leave partial configuration. |
| Resume storage is unavailable | Check the role session, bucket name, permissions and whether the student has uploaded a PDF. |
| The API does not start | Check the MongoDB connection string, Atlas IP access and Clerk configuration. |

## Cleanup

Stop the demo container with `docker stop campusboard-s3`. To retire the demo, preserve any files you need, empty and delete the dedicated S3 bucket, then remove its dedicated IAM role and inline policy. Confirm the resource names before deletion. Removing the bucket disables resume operations until storage is configured again.

## Author

[Akshat Awasthi](https://github.com/NIT-AKSHAT) · [LinkedIn](https://www.linkedin.com/in/akshat-awasthi-092736273/)
