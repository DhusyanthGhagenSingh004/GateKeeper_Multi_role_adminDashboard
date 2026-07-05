# API Documentation

The GateKeeper API provides a robust, RESTful JSON backend designed to power the Multi Role Admin Dashboard. It utilizes a dual-token cookie-based authentication system, securing endpoints through rigorous role-based authorization rules (RBAC).

All requests and responses communicate using `application/json` (with the exception of HTTP-only cookies used for secure session persistence).

---

## Base URL

**Development URL:** `http://localhost:4000/api`

**Production URL:** `[PRODUCTION_URL_PLACEHOLDER]`

---

## Authentication

The API secures resources utilizing **JSON Web Tokens (JWT)**.
* **Access Token:** Short-lived token issued to the client, required as a `Bearer` token in the `Authorization` header for protected routes.
* **Refresh Token:** Long-lived token issued as an `httpOnly`, `secure`, `SameSite=Strict` cookie to prevent Cross-Site Scripting (XSS) attacks.

### Session Restoration & Refresh Rotation
When an access token expires, the client calls the `/api/auth/refresh` endpoint. The server reads the HTTP-only cookie, verifies it, issues a new short-lived access token, and rotates the refresh token (issuing a new one in the cookie). Calling `/api/auth/logout` clears the cookie.

---

## Authentication Flow

```text
[ Client ]                           [ Server ]
    │                                     │
    ├─ 1. POST /api/auth/login ──────────►│ Verify credentials
    │                                     │
    │◄─ 2. JSON: Access Token ────────────┤
    │      Cookie: Refresh Token          │
    │                                     │
    ├─ 3. GET /api/orders (Bearer) ──────►│ Verify Access Token
    │                                     │
    │◄─ 4. JSON: Orders Data ─────────────┤
    │                                     │
    ├─ 5. POST /api/auth/refresh ────────►│ (If Access Token Expired) 
    │     (Cookie implicitly sent)        │ Verify Cookie
    │                                     │
    │◄─ 6. JSON: New Access Token ────────┤ 
    │      Cookie: New Refresh Token      │
    │                                     │
    ├─ 7. POST /api/auth/logout ─────────►│ 
    │◄─ 8. Clear Cookie ──────────────────┤
    │                                     │
```

---

## Response Format

### Success Response
Successful requests always return a JSON payload. Depending on the endpoint, this will either be an object or a paginated response wrapper.

```json
{
  "user": {
    "id": "uuid",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "role": "MANAGER"
  }
}
```

### Error Response
Errors return a standard structure containing an `error` message string, and optionally a `details` array (for Zod validation failures).

```json
{
  "error": "Validation failed",
  "details": [
    {
      "field": "email",
      "message": "Invalid email address"
    }
  ]
}
```

---

## HTTP Status Codes

* **200 OK:** Request succeeded. Data is returned in the payload.
* **201 Created:** Resource successfully created (e.g., POST `/orders`).
* **204 No Content:** Request succeeded, no payload returned (e.g., DELETE).
* **400 Bad Request:** Missing or malformed parameters. Usually triggered by Zod validation failures.
* **401 Unauthorized:** Missing, invalid, or expired Access Token / Refresh Cookie.
* **403 Forbidden:** Authenticated, but lacking the specific Role permission to access the resource/action.
* **404 Not Found:** Resource ID does not exist.
* **409 Conflict:** Duplicate record (e.g., email already exists).
* **429 Too Many Requests:** IP has exceeded the rate limit threshold.
* **500 Internal Server Error:** Unexpected backend exception.

---

# Authentication

Endpoints for managing user sessions and JWTs.

### POST /api/auth/login
* **Purpose:** Authenticate a user and issue session tokens.
* **Authentication Required:** No
* **Permissions Required:** None
* **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
* **Validation Rules:** `email` (valid email), `password` (string, min 6 chars)
* **Success Response (200 OK):**
  * Returns JSON containing `token` (Access Token) and `user` (profile + permission matrix).
  * Sets HTTP-only cookie containing Refresh Token.
* **Error Responses:** 400 Validation Error, 401 Invalid Credentials.

### GET /api/auth/me
* **Purpose:** Retrieve the currently authenticated user's profile and permissions.
* **Authentication Required:** Yes (Bearer Token)
* **Permissions Required:** None
* **Success Response (200 OK):** Returns user profile object.
* **Error Responses:** 401 Unauthorized.

### POST /api/auth/refresh
* **Purpose:** Issue a new Access Token utilizing the HTTP-only Refresh Token cookie.
* **Authentication Required:** No (Relies on Cookie)
* **Permissions Required:** None
* **Cookies Required:** `refreshToken`
* **Success Response (200 OK):** 
  * Returns JSON containing new `token`.
  * Sets new HTTP-only cookie with rotated Refresh Token.
* **Error Responses:** 401 Unauthorized (No cookie, expired, or invalid).

### POST /api/auth/logout
* **Purpose:** Invalidate the user session.
* **Authentication Required:** No
* **Permissions Required:** None
* **Success Response (200 OK):** 
  * Returns `{ message: "Logged out successfully" }`.
  * Clears the `refreshToken` HTTP-only cookie.

---

# Users

Endpoints for managing system staff accounts. 

### GET /api/users
* **Purpose:** Retrieve a list of all system users.
* **Authentication:** Yes
* **Required Permission:** `users.view` (SUPER_ADMIN)
* **Success Response (200 OK):** Returns array of user objects (passwords stripped).

### GET /api/users/:id
* **Purpose:** Retrieve a single user by ID.
* **Authentication:** Yes
* **Required Permission:** `users.view` (SUPER_ADMIN)
* **Success Response (200 OK):** Returns user object.
* **Errors:** 404 Not Found.

### POST /api/users
* **Purpose:** Create a new employee account.
* **Authentication:** Yes
* **Required Permission:** `users.create` (SUPER_ADMIN)
* **Request Body:**
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "securepassword",
    "role": "MANAGER"
  }
  ```
* **Validation:** `name` (string, min 2), `email` (valid email), `password` (string, min 6), `role` (enum: SUPER_ADMIN, MANAGER, STAFF).
* **Success Response (201 Created):** Returns created user object.
* **Errors:** 400 Validation Error, 409 Conflict (Email exists).

### PUT /api/users/:id
* **Purpose:** Update user details (name, email, password).
* **Authentication:** Yes
* **Required Permission:** `users.edit` (SUPER_ADMIN)
* **Success Response (200 OK):** Returns updated user.

### PATCH /api/users/:id/role
* **Purpose:** Promote or demote a user's role.
* **Authentication:** Yes
* **Required Permission:** `users.manage_roles` (SUPER_ADMIN)
* **Request Body:** `{ "role": "MANAGER" }`
* **Success Response (200 OK):** Returns updated user.

### PATCH /api/users/:id/status
* **Purpose:** Activate or deactivate a user account without deleting records.
* **Authentication:** Yes
* **Required Permission:** `users.activate_deactivate` (SUPER_ADMIN)
* **Request Body:** `{ "isActive": false }`
* **Success Response (200 OK):** Returns updated user.

### DELETE /api/users/:id
* **Purpose:** Permanently delete a user.
* **Authentication:** Yes
* **Required Permission:** `users.delete` (SUPER_ADMIN)
* **Success Response (204 No Content):** No payload.
* **Errors:** 404 Not Found, 403 Cannot delete yourself.

---

# Orders

Endpoints for managing customer orders.

### GET /api/orders
* **Purpose:** Retrieve a paginated list of orders.
* **Authentication:** Yes
* **Required Permission:** `orders.view` (ALL ROLES)
* **Query Parameters:**
  * `page` (number, default 1)
  * `limit` (number, default 10)
  * `search` (string, searches customerName or customerEmail)
  * `status` (enum filter: PENDING, PROCESSING, COMPLETED, CANCELLED)
  * `sortBy` (enum: createdAt, totalAmount, customerName)
  * `sortOrder` (enum: asc, desc)
* **Success Response (200 OK):**
  ```json
  {
    "data": [ ...order objects ],
    "meta": { "total": 150, "page": 1, "limit": 10, "totalPages": 15 }
  }
  ```

### GET /api/orders/:id
* **Purpose:** Retrieve specific order details.
* **Authentication:** Yes
* **Required Permission:** `orders.view` (ALL ROLES)
* **Success Response (200 OK):** Returns order object with nested line items.

### POST /api/orders
* **Purpose:** Create a new order.
* **Authentication:** Yes
* **Required Permission:** `orders.create` (SUPER_ADMIN, MANAGER)
* **Request Body:**
  ```json
  {
    "customerName": "Acme Corp",
    "customerEmail": "billing@acme.com",
    "totalAmount": 1500.00,
    "status": "PENDING",
    "items": [
      { "name": "Widget", "quantity": 10, "price": 150.00 }
    ]
  }
  ```
* **Success Response (201 Created):** Returns created order.

### PUT /api/orders/:id
* **Purpose:** Update entire order details.
* **Authentication:** Yes
* **Required Permission:** `orders.edit` (SUPER_ADMIN, MANAGER)
* **Success Response (200 OK):** Returns updated order.

### PATCH /api/orders/:id/status
* **Purpose:** Quickly update workflow status of an order.
* **Authentication:** Yes
* **Required Permission:** `orders.edit` (SUPER_ADMIN, MANAGER)
* **Request Body:** `{ "status": "COMPLETED" }`
* **Success Response (200 OK):** Returns updated order.

### DELETE /api/orders/:id
* **Purpose:** Permanently delete an order.
* **Authentication:** Yes
* **Required Permission:** `orders.delete` (SUPER_ADMIN)
* **Success Response (204 No Content):** No payload.

---

# Dashboard

High-level metrics and aggregates.

### GET /api/dashboard/summary
* **Purpose:** Retrieve system-wide statistics for rendering dashboard widgets.
* **Authentication:** Yes
* **Required Permission:** `dashboard.view` (ALL ROLES)
* **Success Response (200 OK):**
  * **Role-Specific Response:** The payload dynamically strips restricted data.
  * `SUPER_ADMIN`: Sees `totalUsers`, `totalOrders`, `pendingOrders`, `revenue`, `recentOrders`.
  * `MANAGER`: Sees `totalOrders`, `pendingOrders`, `revenue`, `recentOrders`. (`totalUsers` is omitted).
  * `STAFF`: Sees `totalOrders`, `pendingOrders`, `recentOrders`. (`totalUsers` and financial `revenue` metrics are omitted).

---

## Validation Rules

The API utilizes **Zod** middleware to strictly enforce payload shapes before controller execution.

* **Authentication Validation:** Emails must conform to standard RFC 5322 formatting. Passwords enforce a strict minimum 6-character limit to prevent weak dictionary vulnerabilities.
* **User Validation:** Roles must explicitly match the `SUPER_ADMIN`, `MANAGER`, or `STAFF` enums. Unknown fields are stripped automatically.
* **Order Validation:** `totalAmount` and item `price` must be positive floats. `quantity` must be an integer > 0.
* **Query Validation:** Pagination parameters (`page`, `limit`) are coerced from URL strings into valid integers with sensible bounds (e.g., max limit 100). Sort variables map to an explicitly allowed whitelist to prevent database injection.

---

## Permission Matrix

Backend Express middleware (`requirePermission`) enforces this matrix strictly based on the authenticated JWT payload.

| Endpoint (Resource + Action) | SUPER_ADMIN | MANAGER | STAFF |
| :--- | :---: | :---: | :---: |
| `GET /users` (users.view) | ✅ Allowed | ❌ Forbidden | ❌ Forbidden |
| `POST /users` (users.create) | ✅ Allowed | ❌ Forbidden | ❌ Forbidden |
| `PUT /users/:id` (users.edit) | ✅ Allowed | ❌ Forbidden | ❌ Forbidden |
| `DELETE /users/:id` (users.delete) | ✅ Allowed | ❌ Forbidden | ❌ Forbidden |
| `PATCH /users/:id/role` (users.manage_roles) | ✅ Allowed | ❌ Forbidden | ❌ Forbidden |
| `GET /orders` (orders.view) | ✅ Allowed | ✅ Allowed | ✅ Allowed |
| `POST /orders` (orders.create) | ✅ Allowed | ✅ Allowed | ❌ Forbidden |
| `PUT /orders/:id` (orders.edit) | ✅ Allowed | ✅ Allowed | ❌ Forbidden |
| `DELETE /orders/:id` (orders.delete) | ✅ Allowed | ❌ Forbidden | ❌ Forbidden |
| `GET /dashboard/summary` (dashboard.view) | ✅ Allowed | ✅ Allowed | ✅ Allowed |

---

## Security

* **bcrypt:** Passwords are mathematically hashed with 12 salt rounds before database insertion.
* **JWT:** Access tokens are cryptographically signed using HS256 to prevent tampering.
* **Refresh Token Rotation:** Every refresh action voids the previous token and issues a new one, limiting the window of opportunity for token theft.
* **httpOnly Cookies:** Refresh tokens are never exposed to the frontend JavaScript runtime `document.cookie`, preventing exfiltration via XSS.
* **Rate Limiting:** IP-based throttling via `express-rate-limit` mitigates automated credential stuffing against the `/api/auth` endpoints.
* **Permission Middleware:** A fail-closed architectural design where endpoints are locked down explicitly before database interactions.
* **Input Validation:** Zod schemas prevent malformed types from crashing the Node.js runtime or injecting malicious PostgreSQL queries.

---

## Error Responses

### 400 Bad Request
Triggered by invalid JSON or failing Zod schema requirements.
```json
{
  "error": "Validation Error",
  "details": [
    { "field": "role", "message": "Invalid enum value. Expected 'MANAGER' | 'STAFF'" }
  ]
}
```

### 401 Unauthorized
Triggered when the `Authorization: Bearer <token>` header is missing or expired.
```json
{
  "error": "Authentication required. Please log in."
}
```

### 403 Forbidden
Triggered when an authenticated user attempts an action outside their role matrix.
```json
{
  "error": "Access denied. Insufficient permissions for users.delete"
}
```

### 404 Not Found
Triggered when fetching a UUID that does not exist in the database.
```json
{
  "error": "Order not found"
}
```

### 409 Conflict
Triggered on database unique constraint violations (e.g., duplicate emails).
```json
{
  "error": "User with this email already exists"
}
```

---

## Testing

**Backend Testing via Insomnia / Postman:**
1. Send a `POST /api/auth/login` request using one of the test accounts.
2. Copy the `token` string from the JSON response.
3. Configure your API client to send a `Bearer Token` Authorization header using that string.
4. Issue requests against `/api/orders` or `/api/users` depending on the role.

**Refresh Token Testing:**
API clients like Insomnia will automatically manage the `set-cookie` header. Issuing a `POST /api/auth/refresh` with no body will automatically yield a new Access Token.

---

## Test Accounts

The local database seed script generates the following test credentials for immediate usage. All accounts share the same password.

**Password:** `password123`

* **SUPER_ADMIN**
  * `admin@gatekeeper.com`
* **MANAGER**
  * `manager1@gatekeeper.com`
  * `manager2@gatekeeper.com`
* **STAFF**
  * `staff1@gatekeeper.com`
  * `staff2@gatekeeper.com`

---

## Notes

* **Role-Based Responses:** Be aware that endpoints like `GET /api/dashboard/summary` dynamically alter the shape of their JSON payload depending on the JWT identity executing the request.
* **Server-Side Verification:** Unlike frontend hiding which can be bypassed via browser dev tools, the backend permission matrix guarantees zero data leakage regardless of how the API is consumed.
* **UUID Implementation:** All primary keys utilize robust UUID v4 standard formatting rather than predictable autoincrementing integers.
