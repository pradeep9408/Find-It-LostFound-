# Find It — Campus Lost & Found Management Platform

A full-stack web application for managing lost and found items on a university campus. Students can report lost or found items with images, submit ownership claims, and track their status. Admins can manage users and review claim requests.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [AWS S3 Setup](#aws-s3-setup)
- [Google OAuth2 Setup](#google-oauth2-setup)
- [Running Locally](#running-locally)
- [Running with Docker](#running-with-docker)
- [Environment Configuration](#environment-configuration)
- [API Documentation](#api-documentation)
- [API Endpoints Overview](#api-endpoints-overview)
- [Authentication Flow](#authentication-flow)
- [Google OAuth2 Flow](#google-oauth2-flow)
- [Image Upload Flow](#image-upload-flow)
- [Role-Based Access](#role-based-access)
- [Security Highlights](#security-highlights)

---

## Features

### User
- Register and log in with email/password (JWT) or **Google OAuth2**
- Report lost items with title, description, category, location, date and **up to 3 images**
- Report found items with full details and images
- Browse all lost and found items with search and status filter
- View item image galleries with full-screen lightbox
- Submit ownership claims with a description
- Track claim status — Pending / Approved / Rejected
- Upload images directly from device (JPG, PNG, WEBP, max 5 MB each)
- View personal profile and account information

### Admin
- All user capabilities
- View and manage all registered users
- Enable or disable user accounts
- Delete user accounts
- Review all claims across the platform
- Approve or reject pending claims
- Claim approval automatically marks the item as CLAIMED and rejects conflicting claims
- Delete images from any item

---

## Tech Stack

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Java | 17 | Core language |
| Spring Boot | 3.5.3 | Application framework |
| Spring Security | 6.x | Authentication & authorization |
| Spring Data JPA | 3.x | Database ORM |
| PostgreSQL | 14+ | Relational database |
| JJWT | 0.12.6 | JWT token generation & validation |
| Spring OAuth2 Client | 6.x | Google OAuth2 / OIDC login |
| AWS SDK v2 | 2.x | Amazon S3 image storage |
| Java AES-256-CBC | JDK built-in | S3 object key encryption |
| Lombok | - | Boilerplate reduction |
| SpringDoc OpenAPI | 2.8.5 | Swagger UI documentation |
| Maven | - | Build tool |

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 19 | UI framework |
| TypeScript | 6.0 | Type safety |
| Vite | 8.x | Build tool & dev server |
| Tailwind CSS | 4.x | Utility-first styling |
| React Router | 7.x | Client-side routing |
| Axios | 1.x | HTTP client with JWT interceptor |
| Lucide React | 1.x | Icon library |

---

## Project Structure

```
Find-It-LostFound-/                      ← Spring Boot backend (root)
├── src/main/java/com/project/lostfound/
│   ├── config/
│   │   ├── CorsConfig.java              ← Global CORS configuration
│   │   ├── S3Config.java                ← AWS S3Client + S3Presigner beans
│   │   ├── SecurityConfig.java          ← Spring Security + JWT + OAuth2
│   │   └── SwaggerConfig.java           ← OpenAPI / Swagger configuration
│   ├── controller/
│   │   ├── AuthController.java          ← Register, login endpoints
│   │   ├── LostItemController.java      ← Lost item CRUD + image upload
│   │   ├── FoundItemController.java     ← Found item CRUD + image upload
│   │   ├── ClaimRequestController.java  ← Claim submit, approve, reject
│   │   ├── AdminController.java         ← User management (admin only)
│   │   └── ImageController.java         ← Image delete endpoint
│   ├── dto/
│   │   ├── LostItemRequest/Response     ← Includes List<ImageResponse>
│   │   ├── FoundItemRequest/Response    ← Includes List<ImageResponse>
│   │   ├── ImageResponse.java           ← Pre-signed URL + metadata
│   │   └── ...                          ← Auth, Claim, User DTOs
│   ├── entity/
│   │   ├── User.java                    ← Includes googleId, provider fields
│   │   ├── LostItem.java                ← OneToMany → ItemImage
│   │   ├── FoundItem.java               ← OneToMany → ItemImage
│   │   ├── ClaimRequest.java
│   │   └── ItemImage.java               ← Encrypted S3 key + metadata
│   ├── security/
│   │   ├── JwtService.java              ← JWT generate & validate
│   │   ├── JwtAuthenticationFilter.java
│   │   ├── CustomUserDetailsService.java
│   │   ├── CustomOAuth2UserService.java  ← Google OIDC find-or-create user
│   │   ├── OAuth2UserPrincipal.java      ← Bridges User entity + OidcUser
│   │   ├── OAuth2AuthenticationSuccessHandler.java ← Issues JWT after Google login
│   │   └── OAuth2AuthenticationFailureHandler.java
│   ├── service/
│   │   ├── EncryptionService.java        ← AES-256-CBC encrypt/decrypt
│   │   ├── S3Service.java               ← Upload, delete, presign interface
│   │   ├── ImageService.java
│   │   └── impl/
│   │       ├── S3ServiceImpl.java        ← AWS SDK calls
│   │       ├── ImageServiceImpl.java     ← S3 + encryption + DB orchestration
│   │       ├── LostItemServiceImpl.java
│   │       └── FoundItemServiceImpl.java
│   └── util/
│       └── ImageValidator.java           ← Type, size, count validation
├── src/main/resources/
│   └── application.properties
├── encryption.md                         ← AES encryption documentation
├── Dockerfile
├── docker-compose.yml
└── pom.xml

lostfound-frontend/                       ← React + TypeScript frontend
├── src/
│   ├── components/
│   │   ├── layouts/                      ← AppLayout, Sidebar, Navbar, ProtectedRoute
│   │   └── ui/
│   │       ├── ImageUploader.tsx         ← File upload with preview & validation
│   │       ├── ImageGallery.tsx          ← Thumbnail grid + lightbox viewer
│   │       └── ...                       ← Button, Card, Modal, Badge, Toast, etc.
│   ├── contexts/
│   │   └── AuthContext.tsx               ← JWT session management
│   ├── pages/
│   │   ├── auth/
│   │   │   ├── LoginPage.tsx             ← Email/password + Google OAuth2 button
│   │   │   ├── RegisterPage.tsx
│   │   │   └── OAuth2CallbackPage.tsx    ← Handles ?token= redirect from backend
│   │   ├── lostItems/
│   │   ├── foundItems/
│   │   ├── claims/
│   │   ├── admin/
│   │   ├── DashboardPage.tsx
│   │   ├── ProfilePage.tsx
│   │   └── SettingsPage.tsx
│   ├── services/
│   │   ├── api.ts                        ← Axios instance with JWT interceptor
│   │   ├── authService.ts
│   │   ├── lostItemService.ts
│   │   ├── foundItemService.ts
│   │   ├── claimService.ts
│   │   ├── imageService.ts               ← uploadForLostItem, uploadForFoundItem, deleteImage
│   │   ├── adminService.ts
│   │   └── userService.ts
│   └── types/index.ts                    ← All TypeScript interfaces
└── package.json
```

---

## Prerequisites

- **Java 17+** — [Download](https://adoptium.net/)
- **Maven** — bundled via `mvnw` wrapper
- **PostgreSQL 14+** — [Download](https://www.postgresql.org/download/)
- **Node.js 18+** — [Download](https://nodejs.org/)
- **AWS Account** with an S3 bucket and IAM credentials
- **Google Cloud Console** OAuth2 credentials (for Google login)

---

## AWS S3 Setup

### 1. Create S3 Bucket
- Go to AWS Console → S3 → **Create bucket**
- Bucket name: `lostfound-image` (or any name — update `aws.s3.bucket` accordingly)
- Region: `ap-south-1` (or your nearest region — update `aws.s3.region`)
- **Block ALL public access: ON** (keep bucket private — images served via pre-signed URLs)
- Click **Create bucket**

### 2. Create IAM User & Policy
- Go to IAM → Users → **Create user** → name: `lostfound-s3-user`
- Attach an inline policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
    "Resource": "arn:aws:s3:::lostfound-image/*"
  }]
}
```

### 3. Generate Access Keys
- IAM user → **Security credentials** tab → **Create access key**
- Choose **Application running outside AWS**
- Save the **Access Key ID** and **Secret Access Key** — shown only once

---

## Google OAuth2 Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials
2. Create an **OAuth 2.0 Client ID** → Application type: **Web application**
3. Add to **Authorized JavaScript origins**:
   ```
   http://localhost:5173
   http://localhost:8080
   http://localhost:3000
   ```
4. Add to **Authorized redirect URIs**:
   ```
   http://localhost:8080/login/oauth2/code/google
   http://localhost:3000/login/oauth2/code/google
   http://localhost:5173/login/oauth2/code/google
   ```
5. Copy the **Client ID** and **Client Secret** into `.env` (Docker) or `application.properties` (local)

---

## Running Locally

### 1. Database Setup

```sql
CREATE DATABASE lost_found_db;
```

Tables are created automatically by Hibernate (`ddl-auto=update`) on first startup.

---

### 2. Backend

Update credentials in `src/main/resources/application.properties` (or set environment variables), then:

```bash
# Windows
mvnw.cmd spring-boot:run

# macOS / Linux
./mvnw spring-boot:run
```

Backend starts on **http://localhost:8080**

---

### 3. Frontend

```bash
cd lostfound-frontend
npm install
npm run dev
```

Frontend starts on **http://localhost:5173**

Vite automatically proxies `/api`, `/oauth2/authorization`, and `/login/oauth2` requests to the backend.

---

## Running with Docker

### 1. Copy the env file and fill in your values

```bash
cp .env.example .env
```

Edit `.env` — all required values are already set for local Docker use. The file is gitignored.

### 2. Build and start all services

```cmd
docker compose up --build
```

This builds and starts three containers:

| Container | Port | Description |
|---|---|---|
| `lostfound-frontend` | http://localhost:3000 | Nginx serving React + proxy |
| `lostfound-backend` | http://localhost:8080 | Spring Boot API |
| `lostfound-postgres` | internal only | PostgreSQL 16 |

Hibernate auto-creates all tables on first startup.

### 3. Access the app

| URL | Description |
|---|---|
| http://localhost:3000 | Main application (use this) |
| http://localhost:8080/swagger-ui/index.html | Swagger API docs |

### Stop containers

```cmd
docker compose down
```

### Stop and wipe the database

```cmd
docker compose down -v
```

### Rebuild after code changes

```cmd
docker compose down
docker compose up --build
```

---

### Docker Architecture

```
Browser
  │
  ▼
Nginx (localhost:3000)
  ├── /api/*                    → proxy → backend:8080
  ├── /oauth2/authorization/*   → proxy → backend:8080
  ├── /login/oauth2/*           → proxy → backend:8080
  ├── /oauth2/callback          → serve index.html (React route, exact match)
  └── /*                        → serve index.html (SPA fallback)

backend:8080 (Spring Boot)
  └── postgres:5432 (PostgreSQL)
```

`/oauth2/callback` is handled by React on the client — Nginx serves `index.html` for it directly via an exact-match location block, preventing it from being proxied to the backend.

---

## Environment Configuration

| Property / Env Var | Default | Description |
|---|---|---|
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://localhost:5432/lost_found_db` | PostgreSQL connection URL |
| `SPRING_DATASOURCE_USERNAME` | `postgres` | DB username |
| `SPRING_DATASOURCE_PASSWORD` | _(set in properties)_ | DB password |
| `GOOGLE_CLIENT_ID` | _(set in properties)_ | Google OAuth2 client ID |
| `GOOGLE_CLIENT_SECRET` | _(set in properties)_ | Google OAuth2 client secret |
| `AWS_ACCESS_KEY` | _(set in properties)_ | AWS IAM access key |
| `AWS_SECRET_KEY` | _(set in properties)_ | AWS IAM secret key |
| `AWS_S3_BUCKET` | `lostfound-image` | S3 bucket name |
| `AWS_REGION` | `ap-south-1` | AWS region |
| `AES_SECRET_KEY` | `LostFoundSecureKey2024!AES256Bit` | 32-char AES-256 key for S3 key encryption |
| `APP_ADMIN_EMAILS` | _(set in properties)_ | Comma-separated emails granted ADMIN on Google login |
| `APP_FRONTEND_URL` | `http://localhost:5173` | Frontend URL for OAuth2 redirect |

---

## API Documentation

Interactive Swagger UI available at:
```
http://localhost:8080/swagger-ui/index.html
```

**To authenticate in Swagger:**
1. `POST /api/auth/login` → copy the `token` value
2. Click **Authorize 🔒** → enter `Bearer <token>` → click Authorize

---

## API Endpoints Overview

### Authentication (Public)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register with email/password |
| `POST` | `/api/auth/login` | Login, returns JWT token |
| `GET` | `/oauth2/authorization/google` | Initiate Google OAuth2 login |
| `GET` | `/login/oauth2/code/google` | Google callback — handled by Spring Security |

### Lost Items (Requires Auth)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/lost-items` | Get all lost items (includes images) |
| `GET` | `/api/lost-items/{id}` | Get lost item by ID |
| `POST` | `/api/lost-items` | Report a new lost item |
| `PUT` | `/api/lost-items/{id}` | Update lost item (owner or admin) |
| `DELETE` | `/api/lost-items/{id}` | Delete item + all S3 images |
| `GET` | `/api/lost-items/{id}/images` | Get image list for an item |
| `POST` | `/api/lost-items/{id}/images` | Upload images (multipart, max 3) |

### Found Items (Requires Auth)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/found-items` | Get all found items (includes images) |
| `GET` | `/api/found-items/{id}` | Get found item by ID |
| `POST` | `/api/found-items` | Report a new found item |
| `PUT` | `/api/found-items/{id}` | Update found item (owner or admin) |
| `DELETE` | `/api/found-items/{id}` | Delete item + all S3 images |
| `GET` | `/api/found-items/{id}/images` | Get image list for an item |
| `POST` | `/api/found-items/{id}/images` | Upload images (multipart, max 3) |

### Images
| Method | Endpoint | Description |
|---|---|---|
| `DELETE` | `/api/images/{imageId}` | Delete a single image (owner or admin) |

### Claims (Requires Auth)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/claims` | Submit a claim |
| `GET` | `/api/claims` | Own claims (user) or all claims (admin) |
| `PUT` | `/api/claims/{id}/approve` | Approve a claim **(Admin only)** |
| `PUT` | `/api/claims/{id}/reject` | Reject a claim **(Admin only)** |

### Admin (Admin Only)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/users` | List all users |
| `PUT` | `/api/admin/users/{id}/disable` | Disable a user account |
| `PUT` | `/api/admin/users/{id}/enable` | Enable a user account |
| `DELETE` | `/api/admin/users/{id}` | Delete a user account |

---

## Authentication Flow

### Email / Password
```
1. POST /api/auth/login  { email, password }
2. Backend verifies password with BCrypt
3. JWT generated: sub=email, role=USER|ADMIN, exp=10h
4. Frontend stores token in localStorage
5. Axios interceptor attaches: Authorization: Bearer <token>
6. JwtAuthenticationFilter validates on every request
```

### Google OAuth2
```
─── Local Dev (Vite on :5173) ───────────────────────────────────────────
1. User clicks "Continue with Google" → GET /oauth2/authorization/google
2. Vite proxy forwards to Spring Security on :8080
3. Spring redirects to Google consent screen
4. Google redirects back to /login/oauth2/code/google
5. Spring exchanges code → finds/creates user → generates JWT
6. Success handler redirects to http://localhost:5173/oauth2/callback?token=<jwt>
7. OAuth2CallbackPage reads token → stores in localStorage → /dashboard

─── Docker (Nginx on :3000) ─────────────────────────────────────────────
1. User clicks "Continue with Google" → GET /oauth2/authorization/google
2. Nginx proxies to backend:8080
3. Spring redirects to Google consent screen
4. Google redirects back to http://localhost:8080/login/oauth2/code/google
   (hardcoded in application.properties as redirect-uri)
5. Spring exchanges code → finds/creates user → generates JWT
6. Success handler redirects to http://localhost:3000/oauth2/callback?token=<jwt>
   (APP_FRONTEND_URL=http://localhost:3000 from .env)
7. Browser hits localhost:3000/oauth2/callback → Nginx serves index.html (exact match)
8. OAuth2CallbackPage reads token → stores in localStorage → /dashboard
```

---

## Image Upload Flow

```
1. User selects images using the file picker (JPG/PNG/WEBP, ≤5 MB each, max 3)
2. Frontend validates type, size, count — shows preview thumbnails
3. User submits the form
4. POST /api/lost-items → item created, ID returned
5. POST /api/lost-items/{id}/images (multipart/form-data)
6. Backend validates again server-side (ImageValidator)
7. For each file:
   a. S3ServiceImpl uploads file → returns plain S3 object key
   b. EncryptionService.encrypt(key) → AES-256-CBC + Base64
   c. ItemImage saved to DB with encrypted key
   d. Pre-signed URL generated (valid 1 hour)
8. ImageResponse[ ] returned to frontend with presigned imageUrls

Image retrieval:
1. GET /api/lost-items/{id}
2. Backend fetches ItemImage records → decrypt key → generatePresignedUrl()
3. LostItemResponse includes List<ImageResponse> with fresh presigned URLs
4. Frontend renders <img src={imageUrl}> directly from S3 (no backend proxy)
```

---

## Image Validation Rules

| Rule | Value |
|---|---|
| Max images per item | 3 |
| Allowed formats | JPG, JPEG, PNG, WEBP |
| Max file size per image | 5 MB |

Validation runs on both **frontend** (instant user feedback) and **backend** (security enforcement).

---

## Role-Based Access

| Feature | USER | ADMIN |
|---|---|---|
| Register / Login | ✅ | ✅ |
| Google OAuth2 login | ✅ | ✅ |
| Report lost/found item | ✅ | ✅ |
| Upload images | ✅ | ✅ |
| View all items and images | ✅ | ✅ |
| Edit / delete own items | ✅ | ✅ |
| Delete own images | ✅ | ✅ |
| Edit / delete any item | ❌ | ✅ |
| Delete any image | ❌ | ✅ |
| Submit a claim | ✅ | ✅ |
| View own claims | ✅ | ✅ |
| View all claims | ❌ | ✅ |
| Approve / reject claims | ❌ | ✅ |
| View all users | ❌ | ✅ |
| Enable / disable / delete users | ❌ | ✅ |

---

## Security Highlights

- **JWT** — stateless, 10-hour expiry, role embedded as a claim
- **Google OAuth2 (OIDC)** — secure social login, automatic account linking
- **BCrypt** — password hashing for email/password accounts
- **AES-256-CBC** — S3 object keys encrypted before storing in the database
- **Private S3 bucket** — no public access; images only reachable via pre-signed URLs
- **Pre-signed URLs** — time-limited (1 hour), expire automatically
- **Server-side validation** — images re-validated on the backend regardless of frontend
- **Ownership checks** — users can only modify their own items and images
- **Admin email whitelist** — specific emails auto-promoted to ADMIN on Google login

> See `encryption.md` for full AES encryption implementation details.
