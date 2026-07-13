# Find It — Campus Lost & Found Frontend

React + TypeScript frontend for the Find It Campus Lost & Found Management Platform.

---

## Tech Stack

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
src/
├── components/
│   ├── layouts/
│   │   ├── AppLayout.tsx           ← Main app shell (sidebar + navbar)
│   │   ├── Sidebar.tsx             ← Navigation links (admin links for ADMIN role)
│   │   ├── Navbar.tsx              ← Top bar with mobile menu toggle
│   │   └── ProtectedRoute.tsx      ← Auth guard + optional admin guard
│   └── ui/
│       ├── ImageUploader.tsx       ← File upload, preview, validation (max 3 images)
│       ├── ImageGallery.tsx        ← Thumbnail grid + fullscreen lightbox
│       ├── Button.tsx
│       ├── Card.tsx
│       ├── Input.tsx
│       ├── Textarea.tsx
│       ├── Select.tsx
│       ├── Badge.tsx               ← Status badges for items and claims
│       ├── Avatar.tsx
│       ├── Modal.tsx
│       ├── ConfirmDialog.tsx
│       ├── Toast.tsx
│       ├── LoadingSpinner.tsx
│       ├── EmptyState.tsx
│       ├── ErrorState.tsx
│       ├── Pagination.tsx
│       └── SearchBar.tsx
├── contexts/
│   └── AuthContext.tsx             ← JWT decode, localStorage, login/logout
├── hooks/
│   ├── useToast.ts                 ← Toast notification management
│   └── useDebounce.ts              ← Search input debounce
├── pages/
│   ├── auth/
│   │   ├── LoginPage.tsx           ← Email/password + Google OAuth2 button
│   │   ├── RegisterPage.tsx        ← Email/password registration form
│   │   └── OAuth2CallbackPage.tsx  ← Reads ?token= from URL, stores JWT
│   ├── lostItems/
│   │   ├── LostItemsPage.tsx       ← Searchable, filterable list
│   │   ├── LostItemFormPage.tsx    ← Create/edit with ImageUploader
│   │   └── LostItemDetailPage.tsx  ← Detail view with ImageGallery
│   ├── foundItems/
│   │   ├── FoundItemsPage.tsx      ← Searchable, filterable list
│   │   ├── FoundItemFormPage.tsx   ← Create/edit with ImageUploader
│   │   └── FoundItemDetailPage.tsx ← Detail view with ImageGallery
│   ├── claims/
│   │   ├── ClaimsPage.tsx          ← List with filter; admin approve/reject inline
│   │   ├── SubmitClaimPage.tsx     ← Claim submission form
│   │   └── ClaimDetailModal.tsx    ← Claim detail popup
│   ├── admin/
│   │   ├── AdminUsersPage.tsx      ← User management table
│   │   └── AdminClaimsPage.tsx     ← All claims with approve/reject
│   ├── DashboardPage.tsx           ← Stats, quick actions, recent activity
│   ├── ProfilePage.tsx             ← Account info display
│   └── SettingsPage.tsx
├── services/
│   ├── api.ts                      ← Axios instance with JWT interceptor + 401 handler
│   ├── authService.ts              ← login(), register()
│   ├── lostItemService.ts          ← CRUD for lost items
│   ├── foundItemService.ts         ← CRUD for found items
│   ├── claimService.ts             ← submitClaim(), approveClaim(), rejectClaim()
│   ├── imageService.ts             ← uploadForLostItem(), uploadForFoundItem(), deleteImage()
│   ├── adminService.ts             ← User enable/disable/delete
│   └── userService.ts              ← getAllUsers(), getAllAdmins()
├── types/
│   └── index.ts                    ← All TypeScript interfaces matching backend DTOs
└── utils/
    ├── jwt.ts                      ← decodeToken(), isTokenExpired(), getAuthUserFromToken()
    └── formatters.ts               ← formatDate(), formatDateTime(), timeAgo(), getInitials()
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server (proxies /api, /oauth2/authorization, /login/oauth2 to :8080)
npm run dev

# Type check only
npx tsc --noEmit

# Build for production
npm run build
```

Dev server runs on **http://localhost:5173**

---

## Key Features

### Authentication
- **Email/password login** via JWT stored in `localStorage`
- **Google OAuth2** — "Continue with Google" button triggers the backend OAuth2 flow
- Axios interceptor attaches `Authorization: Bearer <token>` to every request
- Automatic redirect to `/login` on any 401 response
- Session restored on page refresh if token is not expired

### Image Upload (`ImageUploader.tsx`)
- **Choose Images** button opens the file picker (supports multi-select on desktop)
- Accepted formats: **JPG, JPEG, PNG, WEBP**
- Max file size: **5 MB** per image
- Max images per item: **3** (counts existing images in edit mode)
- Live thumbnail previews with hover overlay — zoom or remove before submitting
- Counter badge showing `0 / 3`, `1 / 3`, etc.
- Error messages for type violations, size violations, and count overflows

### Image Gallery (`ImageGallery.tsx`)
- 3-column thumbnail grid
- Hover overlay with view and delete actions
- Fullscreen lightbox with previous/next navigation
- Image counter (`1 / 3`) shown in lightbox
- Delete button visible only for item owner or ADMIN role

### Protected Routes
- `<ProtectedRoute>` — redirects to `/login` if not authenticated
- `<ProtectedRoute requireAdmin>` — redirects to `/dashboard` if not ADMIN

### Admin Features
- Admin-only links appear in the sidebar for users with `role === 'ADMIN'`
- User management: search, filter by role, enable/disable/delete accounts
- Claim management: filter by status, approve/reject inline or via detail modal

---

## Routing

| Path | Component | Access |
|---|---|---|
| `/login` | `LoginPage` | Public |
| `/register` | `RegisterPage` | Public |
| `/oauth2/callback` | `OAuth2CallbackPage` | Public |
| `/dashboard` | `DashboardPage` | Auth required |
| `/lost-items` | `LostItemsPage` | Auth required |
| `/lost-items/new` | `LostItemFormPage` | Auth required |
| `/lost-items/:id` | `LostItemDetailPage` | Auth required |
| `/lost-items/:id/edit` | `LostItemFormPage` | Auth required |
| `/found-items` | `FoundItemsPage` | Auth required |
| `/found-items/new` | `FoundItemFormPage` | Auth required |
| `/found-items/:id` | `FoundItemDetailPage` | Auth required |
| `/found-items/:id/edit` | `FoundItemFormPage` | Auth required |
| `/claims` | `ClaimsPage` | Auth required |
| `/claims/new` | `SubmitClaimPage` | Auth required |
| `/profile` | `ProfilePage` | Auth required |
| `/admin/users` | `AdminUsersPage` | Admin only |
| `/admin/claims` | `AdminClaimsPage` | Admin only |

---

## Vite Proxy Configuration

The dev server proxies these paths to the backend at `http://localhost:8080`:

```ts
// vite.config.ts
proxy: {
  '/api': { target: 'http://localhost:8080', changeOrigin: true },
  '/oauth2/authorization': { target: 'http://localhost:8080', changeOrigin: true },
  '/login/oauth2': { target: 'http://localhost:8080', changeOrigin: true },
}
```

`/oauth2/callback` is **not** proxied — it is a React route handled client-side.

For production Docker builds, Nginx handles the proxying — see the root `nginx.conf`.

---

## Google OAuth2 Frontend Flow

### Local Dev (Vite :5173)
```
1. User clicks "Continue with Google" on LoginPage
2. window.location.href = '/oauth2/authorization/google'
3. Vite proxy forwards to Spring Security on :8080
4. Spring redirects browser to Google consent screen
5. User approves → Google redirects to backend /login/oauth2/code/google
6. Spring exchanges code, creates/finds user, generates JWT
7. Spring redirects browser to:
   http://localhost:5173/oauth2/callback?token=<jwt>
8. OAuth2CallbackPage reads ?token= from URL
9. Calls AuthContext.login(token) → decoded and stored in localStorage
10. navigate('/dashboard', { replace: true })
```

### Docker (Nginx :3000)
```
1. User clicks "Continue with Google" on LoginPage
2. window.location.href = '/oauth2/authorization/google'
3. Nginx proxies /oauth2/authorization/* → backend:8080
4. Spring redirects browser to Google consent screen
5. User approves → Google redirects to http://localhost:8080/login/oauth2/code/google
   (redirect-uri hardcoded in application.properties)
6. Spring exchanges code, creates/finds user, generates JWT
7. Spring redirects browser to:
   http://localhost:3000/oauth2/callback?token=<jwt>
   (APP_FRONTEND_URL=http://localhost:3000 from .env)
8. Nginx serves index.html for /oauth2/callback (exact match — not proxied)
9. OAuth2CallbackPage reads ?token= from URL
10. Calls AuthContext.login(token) → decoded and stored in localStorage
11. navigate('/dashboard', { replace: true })
```

---

## Key TypeScript Types

```ts
// Image returned from backend (pre-signed S3 URL)
interface ImageResponse {
  id: number;
  imageUrl: string;            // S3 pre-signed URL, valid for 1 hour
  originalFileName: string;
  contentType: string;
  fileSize: number;
  uploadedAt: string;
}

// Item responses include images array
interface LostItemResponse {
  id: number;
  title: string;
  description: string;
  category: string;
  locationLost: string;
  dateLost: string;
  status: 'OPEN' | 'CLAIMED' | 'CLOSED';
  createdAt: string;
  userEmail: string;
  images: ImageResponse[];    // empty array if no images uploaded
}

interface FoundItemResponse {
  id: number;
  title: string;
  // ... same pattern
  images: ImageResponse[];
}

// Decoded JWT payload shape
interface JwtPayload {
  sub: string;    // user email
  role: string;   // 'USER' or 'ADMIN'
  iat: number;
  exp: number;
}
```

---

## Building for Production

```bash
npm run build
```

Output goes to `dist/`. In the Docker setup, Nginx serves `dist/` as static files and proxies `/api/*` to the backend container.
