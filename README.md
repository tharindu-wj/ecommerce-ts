# E-commerce Application

A full-stack e-commerce application built with React, Node.js, and MongoDB. This project demonstrates a modern web development stack including Docker containerization for local production simulation.

## Tech Stack

### Frontend
-   **Framework**: React (Vite)
-   **Language**: TypeScript
-   **Styling**: Tailwind CSS
-   **State Management**: Zustand
-   **Payments**: Stripe Elements
-   **Icons**: Lucide React
-   **Networking**: Axios

### Backend
-   **Runtime**: Node.js
-   **Framework**: Express.js
-   **Language**: TypeScript
-   **Database**: MongoDB (Mongoose ODM)
-   **Validation**: Zod
-   **Security**: Helmet, CORS
-   **Payments**: Stripe API

### DevOps
-   **Containerization**: Docker
-   **Orchestration**: Docker Compose
-   **Web Server**: Nginx (serving static frontend assets in production)

## Project Structure

```
.
├── client/                 # React Frontend
│   ├── src/                # Source code
│   ├── Dockerfile          # Development Dockerfile
│   ├── Dockerfile.local-prod # Production Dockerfile (Nginx)
│   └── nginx.conf          # Nginx configuration
├── server/                 # Express Backend
│   ├── src/                # Source code (routes, controllers, models)
│   └── Dockerfile          # Server Dockerfile
└── docker-compose.local-prod.yml # Local production orchestration
```

## Prerequisites

-   **Node.js** (v18+ recommended)
-   **Docker** & **Docker Compose**
-   **MongoDB** (if running locally without Docker)
-   **Stripe Account** (for payment processing)

## Environment Variables

Create a `.env` file in the `server` directory and ensure the correct variables are set for your environment.

### Server (`server/.env`)

| Variable | Description | Default (Local) |
| :--- | :--- | :--- |
| `PORT` | API Server Port | `5000` |
| `DATABASE_URL` | MongoDB Connection String | `mongodb://localhost:27017/ecommerce` |
| `STRIPE_SECRET_KEY` | Stripe Secret Key | `sk_test_...` |
| `STRIPE_WEBHOOK_SECRET` | Stripe Webhook Secret | `whsec_...` |
| `FRONTEND_URL` | URL of the frontend app | `http://localhost:5173` |

### Client

The client is configured via build arguments or `.env` files.
- `VITE_API_URL`: URL of the backend API.

## Installation & Local Development

### 1. Clone the Repository

```bash
git clone <repository-url>
cd <project-directory>
```

### 2. Backend Setup

```bash
cd server
npm install
# Create .env file with your credentials
npm run db:seed # Optional: Seed the database
npm run dev
```
The server will start on `http://localhost:5000`.

### 3. Frontend Setup

```bash
cd client
npm install
npm run dev
```
The client will start on `http://localhost:5173`.

## Docker Local Production

You can simulate a production environment locally using Docker Compose. This spins up the database, backend, and an optimized Nginx build of the frontend.

### 1. Environment Setup

Ensure your host `.env` or system environment variables contain the necessary secrets, as they are passed to the container:

- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `FRONTEND_URL` (Should match the Docker host URL, e.g., `http://localhost:8080`)
- `VITE_API_URL` (Should be `http://localhost:5000` or the public URL of the server)

### 2. Run with Docker Compose

```bash
docker-compose -f docker-compose.local-prod.yml up --build
```

### 3. Access the Application

-   **Frontend**: `http://localhost:8080`
-   **Backend API**: `http://localhost:5000`
-   **MongoDB**: `localhost:27018`

## API Documentation

-   `GET /api/health`: Health check endpoint.
-   `GET /api/products`: Fetch list of products.
-   `POST /api/checkout`: Initiate a checkout session.
-   `POST /api/webhook`: Stripe webhook handler.

## Deployment

The project is Docker-ready. For production deployment:
1.  Build the client image using `client/Dockerfile.local-prod` (Nginx).
2.  Build the server image using `server/Dockerfile`.
3.  Deploy containers using your preferred orchestrator (K8s, ECS, or Docker Compose on a VM).
