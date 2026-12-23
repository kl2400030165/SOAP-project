
# ResolveNow – Enterprise Complaint Management System

A production-style, full-stack microservices application built with **Spring Boot**, **React**, **PostgreSQL**, and **Docker**.

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        React Frontend                           │
│                    (Port 3000 / 5173 dev)                       │
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTP / SSE
┌──────────────────────────▼──────────────────────────────────────┐
│                    API Gateway :8080                            │
│              (JWT Auth Filter + CORS + Load Balancing)          │
└──┬──────────────┬────────────────┬──────────────────────────────┘
   │              │                │
┌──▼──┐      ┌───▼───┐       ┌───▼──────┐    ┌──────────────────┐
│Auth │      │Complaint│     │Assignment│    │  Notification    │
│:8081│      │  :8082 │     │  :8083   │    │    :8084         │
└──┬──┘      └───┬────┘     └───┬──────┘    └─────┬────────────┘
   │             │              │                  │
┌──▼─────────────▼──────────────▼──────────────────▼────────────┐
│                    PostgreSQL :5432                            │
│   resolvenow_auth | resolvenow_complaint                       │
│   resolvenow_assignment | resolvenow_notification              │
└────────────────────────────────────────────────────────────────┘
                           ▲
              ┌────────────┘
┌─────────────▼──────────────┐
│   Eureka Server :8761       │
│  (Service Discovery)        │
└─────────────────────────────┘
```

---

## 📦 Services

| Service | Port | Description |
|---------|------|-------------|
| `eureka-server` | 8761 | Netflix Eureka service registry |
| `api-gateway` | 8080 | Spring Cloud Gateway with JWT auth |
| `auth-service` | 8081 | User registration, login, JWT issuance |
| `complaint-service` | 8082 | CRUD complaints, SSE real-time updates |
| `assignment-service` | 8083 | Auto-route complaints to agents |
| `notification-service` | 8084 | Push notifications via SSE |
| `resolvenow-frontend` | 5173 | React SPA (dev) / 3000 (Docker) |

---

## 🚀 Quick Start

### Prerequisites
- Java 17+
- Maven 3.8+
- Node.js 20+
- Docker & Docker Compose
- PostgreSQL 15 (or use Docker)

---

### Option A – Docker Compose (Recommended)

```bash
# 1. Clone / navigate to the project root
cd "SOA project"

# 2. Start everything
docker-compose up --build -d

# 3. Open the app
open http://localhost:3000

# 4. Open PgAdmin (optional)
open http://localhost:5050
# Email: admin@resolvenow.com | Password: admin123
```

**Services start in order:** PostgreSQL → Eureka → Gateway → Microservices → Frontend

---

### Option B – Run Locally (Manual)

#### Step 1 – PostgreSQL Databases

```bash
psql -U postgres -f init-db.sql
```

Or create manually:
```sql
CREATE DATABASE resolvenow_auth;
CREATE DATABASE resolvenow_complaint;
CREATE DATABASE resolvenow_assignment;
CREATE DATABASE resolvenow_notification;
```

#### Step 2 – Start Eureka Server

```bash
cd resolvenow-backend/eureka-server
mvn spring-boot:run
# Verify: http://localhost:8761
```

#### Step 3 – Start API Gateway

```bash
cd resolvenow-backend/api-gateway
mvn spring-boot:run
# Verify: http://localhost:8080/actuator/health
```

#### Step 4 – Start Microservices (in any order)

```bash
# Auth Service
cd resolvenow-backend/auth-service && mvn spring-boot:run &

# Complaint Service
cd resolvenow-backend/complaint-service && mvn spring-boot:run &

# Assignment Service
cd resolvenow-backend/assignment-service && mvn spring-boot:run &

# Notification Service
cd resolvenow-backend/notification-service && mvn spring-boot:run &
```

#### Step 5 – Start Frontend

```bash
cd resolvenow-frontend
npm install
npm run dev
# Open: http://localhost:5173
```

---

## 🔐 Default Credentials

After first run, register via the UI at `/register` or use the seed data.

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@resolvenow.com | admin123 |
| User | user@resolvenow.com | user123 |

---

## 📖 API Documentation (Swagger)

| Service | Swagger URL |
|---------|------------|
| Auth Service | http://localhost:8081/swagger-ui.html |
| Complaint Service | http://localhost:8082/swagger-ui.html |
| Assignment Service | http://localhost:8083/swagger-ui.html |
| Notification Service | http://localhost:8084/swagger-ui.html |

---

## 🔑 Key API Endpoints

### Auth Service (`/api/auth`)
```
POST /api/auth/register     – Register new user
POST /api/auth/login        – Login, returns JWT
GET  /api/auth/me           – Get current user profile
GET  /api/auth/users        – List all users (Admin)
```

### Complaint Service (`/api/complaints`)
```
GET    /api/complaints          – Get all complaints (Admin) or own (User)
GET    /api/complaints/{id}     – Get complaint by ID
GET    /api/complaints/my       – Get my complaints
POST   /api/complaints          – Submit new complaint
PUT    /api/complaints/{id}     – Update complaint
PATCH  /api/complaints/{id}/status – Update status
DELETE /api/complaints/{id}     – Delete complaint (Admin)
GET    /api/complaints/stats    – Dashboard statistics
GET    /api/complaints/stream/{userId} – SSE real-time stream
```

### Assignment Service (`/api/assignments`)
```
GET    /api/assignments                 – Get all assignments
POST   /api/assignments/auto            – Auto-assign by category
POST   /api/assignments                 – Manual assignment
GET    /api/assignments/complaint/{id}  – Get by complaint
PATCH  /api/assignments/{id}/status     – Update assignment status
```

### Notification Service (`/api/notifications`)
```
GET    /api/notifications/user/{userId}          – Get notifications
GET    /api/notifications/user/{userId}/unread   – Unread only
GET    /api/notifications/user/{userId}/unread/count – Count
PATCH  /api/notifications/{id}/read              – Mark read
PATCH  /api/notifications/user/{userId}/read-all – Mark all read
GET    /api/notifications/subscribe/{userId}     – SSE stream
```

---

## 🏛️ Tech Stack

### Backend
- **Java 17**, **Maven**
- **Spring Boot 3.2.5**
- **Spring Cloud 2023.0.1** (Eureka, Gateway, LoadBalancer)
- **Spring Security** (JWT stateless)
- **Spring Data JPA** + **Hibernate**
- **PostgreSQL** database per service
- **JJWT 0.12.x** (JWT tokens)
- **Lombok** (boilerplate reduction)
- **Springdoc OpenAPI** (Swagger)
- **JUnit 5 + Mockito** (tests)

### Frontend
- **React 18** (JavaScript/JSX only, no TypeScript)
- **Vite** (build tool)
- **React Router v6** (SPA routing)
- **Axios** (HTTP client)
- **EventSource / SSE** (real-time)
- **React Hot Toast** (notifications)
- **Lucide React** (icons)
- **date-fns** (date formatting)
- **Custom CSS** (no Tailwind)

### Infrastructure
- **Docker & Docker Compose**
- **Nginx** (frontend reverse proxy)

---

## ✅ Features

### User Features
- 🔐 Register / Login with JWT authentication
- 📋 Submit complaints with title, description, category & priority
- 👁️ Track complaint status in real-time (SSE)
- 🔔 Receive real-time push notifications
- 👤 View and manage profile

### Admin Features
- 📊 Dashboard with complaint statistics
- 📋 View and manage all complaints
- 🔄 Update complaint status
- ⚡ Auto-assign complaints to agents by category
- 👥 View all registered users
- 🗑️ Delete complaints

### System Features
- 🏗️ Microservices architecture with Eureka discovery
- 🔀 API Gateway with JWT validation filter
- 📡 Server-Sent Events (SSE) for real-time updates
- 🔄 Inter-service REST communication
- 🐘 Separate PostgreSQL database per service
- 📖 Swagger/OpenAPI documentation per service
- 🧪 JUnit unit tests per service
- 🐳 Full Docker Compose orchestration

---

## 🔧 Configuration

### JWT Secret
The JWT secret is configured in `api-gateway/src/main/resources/application.yml`:
```yaml
jwt:
  secret: resolvenow-super-secret-jwt-key-2024-must-be-at-least-256-bits-long
```
> ⚠️ Change this in production!

### Database Credentials
Default PostgreSQL credentials (configurable in `application.yml` per service):
- Host: `localhost:5432`
- Username: `postgres`
- Password: `postgres`

---

## 🧪 Running Tests

```bash
# Run all tests for a service
cd resolvenow-backend/auth-service
mvn test

cd resolvenow-backend/complaint-service
mvn test

cd resolvenow-backend/assignment-service
mvn test

cd resolvenow-backend/notification-service
mvn test
```

---

## 📁 Project Structure

```
SOA project/
├── docker-compose.yml
├── init-db.sql
├── README.md
├── resolvenow-backend/
│   ├── eureka-server/
│   ├── api-gateway/
│   ├── auth-service/
│   ├── complaint-service/
│   ├── assignment-service/
│   └── notification-service/
└── resolvenow-frontend/
    ├── src/
    │   ├── api/          # Axios API clients
    │   ├── components/   # Layout, common components
    │   ├── context/      # AuthContext
    │   └── pages/        # All page components
    ├── Dockerfile
    └── nginx.conf
```

---

## 🤝 Department → Category Routing

The Assignment Service auto-routes complaints based on category:

| Category | Department | Agents |
|----------|-----------|--------|
| TECHNICAL | IT_SUPPORT | Alice Chen, Bob Kumar |
| BILLING | FINANCE | Carol Smith, David Lee |
| GENERAL | CUSTOMER_SERVICE | Eva Martinez, Frank Wilson |
| PRODUCT | PRODUCT_TEAM | Grace Liu, Hank Brown |
| SERVICE | CUSTOMER_SERVICE | Eva Martinez, Frank Wilson |
| OTHER | GENERAL_SUPPORT | Iris Johnson, Jack Davis |

The system uses **least-loaded** agent selection to balance workload.

---

## 🛡️ Security Flow

```
Client → [Request + Bearer JWT] → API Gateway
                                        ↓
                               JwtAuthFilter validates token
                                        ↓
                         Extracts claims → adds headers:
                         X-User-Id, X-User-Email, X-User-Role, X-User-Name
                                        ↓
                              Routes to downstream service
                                        ↓
                         Service reads headers (no JWT needed)
```

---

## 📊 Eureka Dashboard

Visit `http://localhost:8761` to see all registered services.

---

*Built with ❤️ for the ResolveNow SOA Project*
=======
"# SOAP-project" 
>>>>>>> 462a6a33035daa9976d7476ffecb9c716bac6d46
