# MathSync Backend API

The backend REST API server for the **MathSync** platform. Built using **Node.js**, **Express**, and **MongoDB** (via **Mongoose**), it handles authentication, classrooms, lessons, games, quizzes, metrics aggregation, and security protections.

---

## Technical Stack & Features

* **Server Framework**: [Express](https://expressjs.com/) (Node.js ES module configuration).
* **Database**: [Mongoose](https://mongoosejs.com/) (MongoDB Object Modeling).
* **Authentication**: JWT-based authentication with token refresh endpoints (`jsonwebtoken` and `bcryptjs`).
* **Security & Shielding**: Integrates [Arcjet](https://arcjet.com/) security layer for rate limiting, bot protection, and request schema inspection.
* **Observability / Telemetry**: Exposes custom metrics via `prom-client` on the `/metrics` endpoint, ready to be scraped by Prometheus.
* **Storage & Uploads**: Utilizes `multer` and [Cloudinary](https://cloudinary.com/) SDK for storing and serving image uploads.
* **API Documentation**: Automated Swagger OpenAPI 3.0 docs served directly on the root endpoint (`/`).

---

## Directory Structure

```text
BACKEND-MATHSYNC/
├── src/
│   ├── config/              # Swagger & environment variable configurations
│   ├── database/            # MongoDB connection logic
│   ├── controllers/         # Request handling and business logic
│   ├── models/              # Mongoose DB schema definitions
│   ├── middlewares/         # Auth, Prometheus telemetry, and error handlers
│   ├── routers/             # Express route paths defining the API endpoints
│   ├── helper/              # Generic utility methods and functions
│   ├── scripts/             # Admin, seeding, and migration tasks
│   └── app.js               # Express application entrypoint
│
├── .github/workflows/       # GitHub CI/CD build & GitOps deployment pipeline
│   └── deploy.yml           # Automated ECR image build, push, and Kustomize update
│
├── Dockerfile               # Node 20 alpine production image builder
├── eslint.config.js         # ESLint style configuration
└── package.json             # Application dependencies and run scripts
```

---

## API Endpoints Reference

All endpoints are prefixed with `/api/v1/`.

| Endpoint Path | Description |
|---|---|
| `/` | Swagger API Interactive Documentation |
| `/health` | Health Check (returns `{ "status": "UP" }`) |
| `/ready` | Readiness Check (returns `{ "ready": true }`) |
| `/metrics` | Prometheus scraped cluster telemetry |
| `/api/v1/auth` | User signup, login, refresh-tokens, and logout |
| `/api/v1/users` | Profile retrieval and user configuration settings |
| `/api/v1/classrooms` | Classroom creation, enrollment, and management |
| `/api/v1/lessons` | Lesson templates and assignment files |
| `/api/v1/quizzes` | Quiz creation and test options |
| `/api/v1/quiz-submissions` | Quiz completions, grading, and submissions |
| `/api/v1/games` | Math sync gameplay assets and settings |
| `/api/v1/game-submissions` | High score tracking and game history logs |
| `/api/v1/images` | Profile and asset uploading via Cloudinary |
| `/api/v1/announcements` | Classroom announcement postings |
| `/api/v1/progress` | General user and classroom progress calculations |
| `/api/v1/calendar` | Schedule logs, assignments deadlines, and calendar events |

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (`v20.x` or higher recommended)
- [MongoDB](https://www.mongodb.com/) (local instance or MongoDB Atlas cluster connection string)

### 1. Setup Environment Configuration
Copy the development variables file and configure your credentials:

```bash
cp .env.development.local .env.development.local
```

Ensure the following variables are populated in your local file:
- `DB_URI`: MongoDB database connection string.
- `JWT_SECRET` & `REFRESH_TOKEN_SECRET`: Keys for signing authentication tokens.
- `ARCJET_KEY`: Security license key from Arcjet dashboard.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Credentials for cloud asset storage.

### 2. Install Dependencies
```bash
npm install
```

### 3. Run the Server
* **Development Mode (with auto-reload/Nodemon)**:
  ```bash
  npm run dev
  ```
* **Production Mode**:
  ```bash
  npm start
  ```

The server will start on port `5500` (by default) and output:
```text
Server is running on port 5500
Connected to the database successfully
Swagger docs are available at http://localhost:5500
```

---

## Dockerization

You can containerize the application to run locally in a simulated production environment:

```bash
# Build the Docker image
docker build -t mathsync-backend:latest .

# Run the container exposing port 5500 and feeding the local config file
docker run -d -p 5500:5500 --env-file .env.development.local --name mathsync-backend-app mathsync-backend:latest
```

---

## CI/CD Deployment Architecture

The repository comes pre-packaged with a GitHub Actions workflow in [.github/workflows/deploy.yml](file:///c:/Users/awse/Desktop/DEVOPS/BACKEND-MATHSYNC/.github/workflows/deploy.yml).

On push to the `main` branch, the runner performs the following tasks automatically:
1. **OIDC Authentication**: Authenticates with AWS using OpenID Connect (OIDC) through the IAM Role `arn:aws:iam::480582412269:role/GitHubActions-EKS-Deploy`.
2. **ECR Login**: Authenticates the Docker daemon to Amazon Elastic Container Registry (ECR).
3. **Build & Tag**: Compiles the Node.js application into a production image tagged with the short git commit SHA (`${GITHUB_SHA::7}`).
4. **Push**: Uploads the image to `480582412269.dkr.ecr.ap-southeast-1.amazonaws.com/mathsync-backend`.
5. **GitOps Trigger**: Checks out the GitOps manifests repository (`Geoxylitiz/mathsync-gitops`), runs `kustomize edit set image` to update the deployment image tag, and pushes the changes back to git. ArgoCD will then synchronize the new image to EKS automatically.
