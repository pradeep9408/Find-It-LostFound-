# Campus Lost & Found Management Platform

A full-stack web application for managing lost and found items on a university campus. Students can report lost or found items, submit ownership claims, and track their status. Admins can manage users and review claim requests.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Running with Docker](#running-with-docker) ⭐ Recommended
- [Running Locally (without Docker)](#running-locally-without-docker)
  - [1. Database Setup](#1-database-setup)
  - [2. Backend Setup](#2-backend-setup)
  - [3. Frontend Setup](#3-frontend-setup)
- [Environment Configuration](#environment-configuration)
- [API Documentation](#api-documentation)
- [API Endpoints Overview](#api-endpoints-overview)
- [Authentication Flow](#authentication-flow)
- [Role-Based Access](#role-based-access)
- [Screenshots](#screenshots)

---

## Features

### User
- Register and log in with JWT-based authentication
- Report lost items with title, description, category, location, and date
- Report found items with full details
- Browse all lost and found items with search and filter
- Submit ownership claims with proof of ownership
- Track the status of submitted claims (Pending / Approved / Rejected)
- View personal profile and account information

### Admin
- All user capabilities
- View and manage all registered users
- Enable or disable user accounts
- Delete user accounts
- Review all claims across the platform
- Approve or reject pending claims
- Claim approval automatically marks the item as CLAIMED and rejects conflicting claims

---

## Tech Stack

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Java | 17 | Core language |
| Spring Boot | 3.5.3 | Application framework |
| Spring Security | 6.x | Authentication & authorization |
| Spring Data JPA | 3.x | Database ORM |
| PostgreSQL | - | Relational database |
| JJWT | 0.12.6 | JWT token generation & validation |
| Lombok | - | Boilerplate reduction |
| SpringDoc OpenAPI | 2.8.5 | Swagger UI documentation |
| Maven | - | Build tool |

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 19 | UI framework |
| TypeScript | 6.0 | Type safety |
| Vite | 8.1 | Build tool & dev server |
| Tailwind CSS | 4.x | Utility-first styling |
| React Router | 7.x | Client-side routing |
| Axios | 1.x | HTTP client |
| Lucide React | 1.x | Icon library |

---

## Project Structure

```
lostfound/                          ← Spring Boot backend (root)
├── src/main/java/com/project/lostfound/
│   ├── config/
│   │   ├── SecurityConfig.java     ← Spring Security + JWT filter chain
│   │   └── SwaggerConfig.java      ← OpenAPI / Swagger configuration
│   ├── controller/                 ← REST API endpoints
│   │   ├── AuthController.java
│   │   ├── LostItemController.java
│   │   ├── FoundItemController.java
│   │   ├── ClaimRequestController.java
│   │   ├── AdminController.java
│   │   └── TestController.java
│   ├── dto/                        ← Request/Response data transfer objects
│   ├── entity/                     ← JPA entities (User, LostItem, FoundItem, ClaimRequest)
│   ├── enums/                      ← Role, LostItemStatus, FoundItemStatus, ClaimStatus
│   ├── exception/                  ← Global exception handler
│   ├── repository/                 ← Spring Data JPA repositories
│   ├── security/                   ← JWT service, filter, UserDetailsService
│   └── service/                    ← Business logic (interfaces + implementations)
├── src/main/resources/
│   └── application.properties      ← Database and server config
└── pom.xml

lostfound-frontend/                 ← React frontend
├── src/
│   ├── components/
│   │   ├── layouts/                ← AppLayout, Sidebar, Navbar, ProtectedRoute
│   │   └── ui/                     ← Button, Card, Modal, Badge, Toast, Table, etc.
│   ├── contexts/
│   │   └── AuthContext.tsx         ← JWT session management
│   ├── hooks/
│   │   ├── useToast.ts
│   │   └── useDebounce.ts
│   ├── pages/
│   │   ├── auth/                   ← LoginPage, RegisterPage
│   │   ├── lostItems/              ← List, Form, Detail
│   │   ├── foundItems/             ← List, Form, Detail
│   │   ├── claims/                 ← List, Submit, ClaimDetailModal
│   │   ├── admin/                  ← AdminUsersPage, AdminClaimsPage
│   │   ├── DashboardPage.tsx
│   │   ├── ProfilePage.tsx
│   │   └── SettingsPage.tsx
│   ├── services/                   ← Axios service files per module
│   ├── types/                      ← TypeScript interfaces matching backend DTOs
│   └── utils/                      ← JWT decoder, date formatters
├── vite.config.ts                  ← Vite config with /api proxy to :8080
└── package.json
```

---

## Running with Docker

> **Recommended.** One command starts the database, backend, and frontend together.

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running

### Start everything

```bash
# From the project root (lostfound/)
docker compose up --build
```

Docker will:
1. Pull `postgres:16-alpine`, `maven:3.9.6`, `node:20-alpine`, `nginx:1.27-alpine`
2. Build the backend JAR inside a Maven container (Stage 1), then copy it into a slim JRE image (Stage 2)
3. Build the React app inside a Node container (Stage 1), then serve the static files with Nginx (Stage 2)
4. Start all three services in the correct order (DB → Backend → Frontend)

| Service | URL |
|---|---|
| Frontend | http://localhost |
| Backend API | http://localhost:8080 |
| Swagger UI | http://localhost:8080/swagger-ui/index.html |
| PostgreSQL | localhost:5432 |

### Stop everything

```bash
docker compose down
```

### Stop and remove all data (including the database volume)

```bash
docker compose down -v
```

### Useful commands

```bash
# View logs for all services
docker compose logs -f

# View logs for one service
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f db

# Rebuild a single service after code changes
docker compose up --build backend
docker compose up --build frontend

# Run in detached (background) mode
docker compose up --build -d
```

### Docker image sizes (approximate)

| Image | Stage 1 (discarded) | Final image |
|---|---|---|
| Backend | ~700 MB (Maven + JDK) | ~180 MB (JRE Alpine) |
| Frontend | ~400 MB (Node + deps) | ~25 MB (Nginx Alpine) |

---

## Running Locally (without Docker)

### Prerequisites

- **Java 17+** — [Download](https://adoptium.net/)
- **Maven** — included via `mvnw` wrapper, no separate install needed
- **PostgreSQL 14+** — [Download](https://www.postgresql.org/download/)
- **Node.js 18+** — [Download](https://nodejs.org/)
- **npm 9+** — included with Node.js


### 1. Database Setup

Open **pgAdmin** or **psql** and create the database:

```sql
CREATE DATABASE lost_found_db;
```

> The tables are created automatically by Hibernate (`ddl-auto=update`) when the backend starts.

---

### 2. Backend Setup

**Clone / open the project** in the `lostfound` folder, then update `application.properties` with your PostgreSQL credentials:

```properties
# src/main/resources/application.properties
spring.datasource.url=jdbc:postgresql://localhost:5432/lost_found_db
spring.datasource.username=postgres
spring.datasource.password=YOUR_PASSWORD
```

**Start the backend:**

```bash
# Windows
mvnw.cmd spring-boot:run

# macOS / Linux
./mvnw spring-boot:run
```

The server starts on **http://localhost:8080**

You should see:
```
Started LostfoundApplication in X.XXX seconds (JVM running for X.XXX)
```

---

### 3. Frontend Setup

Open a new terminal in the `lostfound-frontend` folder:

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend starts on **http://localhost:5173**

> The Vite dev server automatically proxies all `/api` requests to `http://localhost:8080` — no CORS configuration needed.

---

## Environment Configuration

### Backend — `application.properties`

| Property | Default | Description |
|---|---|---|
| `spring.datasource.url` | `jdbc:postgresql://localhost:5432/lost_found_db` | PostgreSQL connection URL |
| `spring.datasource.username` | `postgres` | Database username |
| `spring.datasource.password` | *(set yours)* | Database password |
| `spring.jpa.hibernate.ddl-auto` | `update` | Auto-creates/updates tables |
| `server.port` | `8080` | Backend server port |

### Frontend — `vite.config.ts`

The proxy target defaults to `http://localhost:8080`. If your backend runs on a different port, update it:

```ts
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8080',  // ← change if needed
      changeOrigin: true,
    },
  },
},
```

---

## API Documentation

Once the backend is running, interactive Swagger UI is available at:

```
http://localhost:8080/swagger-ui/index.html
```

**How to authenticate in Swagger UI:**
1. Call `POST /api/auth/login` with your credentials
2. Copy the `token` value from the response
3. Click the **Authorize 🔒** button at the top of the page
4. Enter `Bearer <your_token>` and click **Authorize**
5. All protected endpoints will now include your token automatically

---

## API Endpoints Overview

### Authentication (Public)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/admin/register` | Register a new admin |
| `POST` | `/api/auth/login` | Login and receive JWT token |

### Lost Items (Requires Auth)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/lost-items` | Get all lost items |
| `GET` | `/api/lost-items/{id}` | Get lost item by ID |
| `POST` | `/api/lost-items` | Report a new lost item |
| `PUT` | `/api/lost-items/{id}` | Update a lost item (owner/admin) |
| `DELETE` | `/api/lost-items/{id}` | Delete a lost item (owner/admin) |

### Found Items (Requires Auth)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/found-items` | Get all found items |
| `GET` | `/api/found-items/{id}` | Get found item by ID |
| `POST` | `/api/found-items` | Report a new found item |
| `PUT` | `/api/found-items/{id}` | Update a found item (owner/admin) |
| `DELETE` | `/api/found-items/{id}` | Delete a found item (owner/admin) |

### Claims (Requires Auth)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/claims` | Submit a claim |
| `GET` | `/api/claims` | Get claims (own claims for users, all for admin) |
| `PUT` | `/api/claims/{id}/approve` | Approve a claim **(Admin only)** |
| `PUT` | `/api/claims/{id}/reject` | Reject a claim **(Admin only)** |

### Admin Management (Admin Only)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/users` | Get all users |
| `PUT` | `/api/admin/users/{id}/disable` | Disable a user account |
| `PUT` | `/api/admin/users/{id}/enable` | Enable a user account |
| `DELETE` | `/api/admin/users/{id}` | Delete a user account |

---

## Authentication Flow

```
1. User submits credentials → POST /api/auth/login
2. Backend verifies password with BCrypt
3. Backend generates signed JWT token containing:
   - sub: user email
   - role: USER or ADMIN
   - iat: issued at
   - exp: expires in 10 hours
4. Frontend stores token in localStorage
5. Axios interceptor attaches token to every request:
   Authorization: Bearer <token>
6. JwtAuthenticationFilter validates token on each request
7. Spring Security grants access based on role
```

---

## Role-Based Access

| Feature | USER | ADMIN |
|---|---|---|
| Register / Login | ✅ | ✅ |
| Report lost item | ✅ | ✅ |
| Report found item | ✅ | ✅ |
| View all items | ✅ | ✅ |
| Edit / delete own items | ✅ | ✅ |
| Edit / delete any item | ❌ | ✅ |
| Submit a claim | ✅ | ✅ |
| View own claims | ✅ | ✅ |
| View all claims | ❌ | ✅ |
| Approve / reject claims | ❌ | ✅ |
| View all users | ❌ | ✅ |
| Enable / disable users | ❌ | ✅ |
| Delete users | ❌ | ✅ |

---

## Screenshots

> Start the application and visit `http://localhost:5173` to see:

- **Login / Register** — Clean auth pages with form validation
- **Dashboard** — Stat cards + recent activity + quick actions
- **Lost Items** — Searchable, filterable table with status badges
- **Found Items** — Same layout with found-specific statuses
- **Claims** — Claim list with inline approve/reject for admins
- **Admin Panel** — User management with enable/disable/delete actions
- **Swagger UI** — Full interactive API docs at `/swagger-ui/index.html`
