# Campus Lost & Found Platform - API Reference Guide

This document lists all the REST API endpoints available in the application, including the request formats, header requirements, and expected responses.

---

## Base Configuration & Swagger Documentation
*   **Swagger UI (Interactive API Docs)**: `http://localhost:8080/swagger-ui/index.html` (Accessible without token)
*   **OpenAPI JSON Docs**: `http://localhost:8080/v3/api-docs`

---

## 1. Authentication Module (Public APIs)

### A. Register User
*   **Method**: `POST`
*   **URL**: `/api/auth/register`
*   **Authentication**: Public (None)
*   **Request Headers**:
    *   `Content-Type: application/json`
*   **Request Body (JSON)**:
    ```json
    {
      "firstName": "Pradeep",
      "lastName": "k",
      "email": "pradeep@gmail.com",
      "password": "pradeep123"
    }
    ```
*   **Expected Response**: `200 OK`
    *   *Body*: `"User Registered Successfully"`

### B. Register Admin
*   **Method**: `POST`
*   **URL**: `/api/auth/admin/register`
*   **Authentication**: Public (None)
*   **Request Headers**:
    *   `Content-Type: application/json`
*   **Request Body (JSON)**:
    ```json
    {
      "firstName": "Admin",
      "lastName": "User",
      "email": "admin@gmail.com",
      "password": "adminpassword"
    }
    ```
*   **Expected Response**: `200 OK`
    *   *Body*: `"Admin Registered Successfully"`

### C. Login
*   **Method**: `POST`
*   **URL**: `/api/auth/login`
*   **Authentication**: Public (None)
*   **Request Headers**:
    *   `Content-Type: application/json`
*   **Request Body (JSON)**:
    ```json
    {
      "email": "pradeep@gmail.com",
      "password": "pradeep123"
    }
    ```
*   **Expected Response**: `200 OK`
    *   *Body (JSON)*:
        ```json
        {
          "token": "eyJhbGciOiJIUzI1NiJ9..."
        }
        ```

---

## 2. Lost Item Module (Requires Authentication)
*All endpoints in this section require the header: `Authorization: Bearer <token>`*

### A. Create Lost Item
*   **Method**: `POST`
*   **URL**: `/api/lost-items`
*   **Request Body (JSON)**:
    ```json
    {
      "title": "Black Leather Wallet",
      "description": "Lost my wallet near the library café.",
      "category": "Personal Items",
      "locationLost": "University Library",
      "dateLost": "2026-06-25"
    }
    ```
*   **Expected Response**: `200 OK`
    *   *Body (JSON)*:
        ```json
        {
          "id": 1,
          "title": "Black Leather Wallet",
          "description": "Lost my wallet near the library café.",
          "category": "Personal Items",
          "locationLost": "University Library",
          "dateLost": "2026-06-25",
          "status": "OPEN",
          "createdAt": "2026-06-29T16:26:44",
          "updatedAt": "2026-06-29T16:26:44",
          "userId": 2,
          "userEmail": "john.doe@example.com"
        }
        ```

### B. Get All Lost Items
*   **Method**: `GET`
*   **URL**: `/api/lost-items`
*   **Expected Response**: `200 OK` with JSON array of lost items.

### C. Get Lost Item by ID
*   **Method**: `GET`
*   **URL**: `/api/lost-items/{id}`
*   **Expected Response**: `200 OK` with target lost item details.

### D. Update Lost Item
*   **Method**: `PUT`
*   **URL**: `/api/lost-items/{id}`
*   **Access**: Allowed for **Owner of the item** or **Admin**.
*   **Request Body (JSON)**:
    ```json
    {
      "title": "Black Leather Wallet (Updated)",
      "description": "Lost my wallet near the café.",
      "category": "Personal Items",
      "locationLost": "Library Café Area",
      "dateLost": "2026-06-25"
    }
    ```
*   **Expected Response**: `200 OK` with updated item JSON.

### E. Delete Lost Item
*   **Method**: `DELETE`
*   **URL**: `/api/lost-items/{id}`
*   **Access**: Allowed for **Owner of the item** or **Admin**.
*   **Expected Response**: `200 OK`
    *   *Body*: `"Lost item deleted successfully"`

---

## 3. Found Item Module (Requires Authentication)
*All endpoints in this section require the header: `Authorization: Bearer <token>`*

### A. Create Found Item
*   **Method**: `POST`
*   **URL**: `/api/found-items`
*   **Request Body (JSON)**:
    ```json
    {
      "title": "iPhone 15 Pro",
      "description": "Found a grey iPhone on a bench outside chemistry block.",
      "category": "Electronics",
      "locationFound": "Chemistry Block Bench",
      "dateFound": "2026-06-26"
    }
    ```
*   **Expected Response**: `200 OK`
    *   *Body (JSON)*:
        ```json
        {
          "id": 1,
          "title": "iPhone 15 Pro",
          "description": "Found a grey iPhone on a bench outside chemistry block.",
          "category": "Electronics",
          "locationFound": "Chemistry Block Bench",
          "dateFound": "2026-06-26",
          "status": "AVAILABLE",
          "createdAt": "2026-06-29T16:26:44",
          "updatedAt": "2026-06-29T16:26:44",
          "userId": 2,
          "userEmail": "john.doe@example.com"
        }
        ```

### B. Get All Found Items
*   **Method**: `GET`
*   **URL**: `/api/found-items`
*   **Expected Response**: `200 OK` with JSON array of found items.

### C. Get Found Item by ID
*   **Method**: `GET`
*   **URL**: `/api/found-items/{id}`
*   **Expected Response**: `200 OK` with target found item details.

### D. Update Found Item
*   **Method**: `PUT`
*   **URL**: `/api/found-items/{id}`
*   **Access**: Allowed for **Owner of the item** or **Admin**.
*   **Request Body (JSON)**:
    ```json
    {
      "title": "iPhone 15 Pro (Updated)",
      "description": "Found on chemistry block bench.",
      "category": "Electronics",
      "locationFound": "Chemistry Block Bench",
      "dateFound": "2026-06-26"
    }
    ```
*   **Expected Response**: `200 OK` with updated item JSON.

### E. Delete Found Item
*   **Method**: `DELETE`
*   **URL**: `/api/found-items/{id}`
*   **Access**: Allowed for **Owner of the item** or **Admin**.
*   **Expected Response**: `200 OK`
    *   *Body*: `"Found item deleted successfully"`

---

## 4. Claim Workflow Module (Requires Authentication)
*All endpoints in this section require the header: `Authorization: Bearer <token>`*

### A. Submit Claim
*   **Method**: `POST`
*   **URL**: `/api/claims`
*   **Request Body (JSON)**:
    ```json
    {
      "lostItemId": null,
      "foundItemId": 1,
      "description": "It has a blue cover case and a sticker of a cat on the back."
    }
    ```
    *(Note: Specify either `lostItemId` or `foundItemId` to make a claim).*
*   **Expected Response**: `200 OK`
    *   *Body (JSON)*:
        ```json
        {
          "id": 1,
          "claimantId": 2,
          "claimantEmail": "john.doe@example.com",
          "lostItemId": null,
          "foundItemId": 1,
          "description": "It has a blue cover case and a sticker of a cat on the back.",
          "status": "PENDING",
          "createdAt": "2026-06-29T16:45:00"
        }
        ```

### B. View Claims
*   **Method**: `GET`
*   **URL**: `/api/claims`
*   **Response mapping**:
    *   **If User Token is used**: Returns list of claims submitted by **this user only**.
    *   **If Admin Token is used**: Returns list of **all** claims submitted across the platform.

### C. Approve Claim Request
*   **Method**: `PUT`
*   **URL**: `/api/claims/{id}/approve`
*   **Access**: Restricted to **Admin** role only.
*   **Expected Response**: `200 OK` with approved claim DTO. *(This transitions the item status to `CLAIMED` and rejects conflicting claims)*.

### D. Reject Claim Request
*   **Method**: `PUT`
*   **URL**: `/api/claims/{id}/reject`
*   **Access**: Restricted to **Admin** role only.
*   **Expected Response**: `200 OK` with rejected claim DTO.

---

## 5. Admin Management Panel (Admin-Only)
*All endpoints in this section require the header: `Authorization: Bearer <Admin_token>`*

### A. View All Users
*   **Method**: `GET`
*   **URL**: `/api/admin/users`
*   **Expected Response**: `200 OK` with the JSON list of all users.

### B. Disable User Account
*   **Method**: `PUT`
*   **URL**: `/api/admin/users/{id}/disable`
*   **Expected Response**: `200 OK`
    *   *Body*: `"User account has been disabled successfully"`

### C. Enable User Account
*   **Method**: `PUT`
*   **URL**: `/api/admin/users/{id}/enable`
*   **Expected Response**: `200 OK`
    *   *Body*: `"User account has been enabled successfully"`

### D. Delete User Account
*   **Method**: `DELETE`
*   **URL**: `/api/admin/users/{id}`
*   **Expected Response**: `200 OK`
    *   *Body*: `"User account has been deleted successfully"`

---

## 6. Testing & Role Verification Endpoints

### A. Fetch Registered Admins
*   **Method**: `GET`
*   **URL**: `/api/auth/admins`
*   **Access**: Restricted to **Admin** role only.

### B. Fetch Registered Users
*   **Method**: `GET`
*   **URL**: `/api/auth/users`
*   **Access**: Restricted to **Admin** role only.

### C. Verify User Access
*   **Method**: `GET`
*   **URL**: `/api/test/user`
*   **Access**: Allowed for **User** or **Admin** role.

### D. Verify Admin Access
*   **Method**: `GET`
*   **URL**: `/api/test/admin`
*   **Access**: Restricted to **Admin** role only.
