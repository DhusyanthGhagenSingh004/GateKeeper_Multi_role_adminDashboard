# Multi Role Admin Dashboard With Permission Based Access

A production-ready, full-stack administrative dashboard designed to demonstrate enterprise-grade role-based access control (RBAC). This application provides a secure, dynamic interface where user capabilities and data visibility are strictly enforced based on their assigned role: Super Admin, Manager, or Staff. 

The purpose of this project is to showcase a robust architecture that handles complex authorization rules seamlessly across both the frontend client and the backend REST API. It goes beyond simple UI hiding by ensuring that all protected resources are guarded at the middleware level, preventing unauthorized data access or mutations.

This project is intended for software engineering teams, technical interviewers, and system architects looking for a comprehensive reference implementation of modern authentication flows, granular permission matrices, and clean, scalable separation of concerns in a React and Node.js stack.

---

## Features

### Authentication & Authorization
* **Secure Login System:** JWT-based authentication with short-lived access tokens and secure HTTP-only refresh cookies.
* **Role-Based Access Control:** Granular permission system enforcing capabilities across `SUPER_ADMIN`, `MANAGER`, and `STAFF` roles.
* **Dynamic Routing & Navigation:** The frontend automatically reconfigures sidebars, routes, and UI components based on the authenticated user's capabilities.
* **Backend Enforcement:** Custom Express middleware strictly validates role permissions before executing controller logic.

### User Management
* **CRUD Operations:** Complete interface for creating, viewing, updating, and deleting system users.
* **Role Assignment:** Secure capability to promote or demote user roles, strictly guarded for Super Admins only.
* **Status Toggling:** Ability to activate or deactivate user accounts instantly.

### Order Management
* **Data Table:** Robust order listing with pagination, sorting, filtering, and search capabilities.
* **Role-Specific Actions:** Context-aware action buttons (e.g., Staff can view, Managers can edit, Super Admins can delete).
* **Creation & Assignment:** Form-based workflow for creating new orders and assigning them to specific users.

### Dashboard & Reporting
* **Real-time Metrics:** Summary cards displaying total users, active orders, and revenue metrics.
* **Visual Breakdown:** Order status distribution charts and recent activity feeds.

### Security & UX
* **Responsive UI:** Fully responsive Tailwind CSS layout optimized for desktop, tablet, and mobile devices.
* **Optimistic Updates:** React Query integration for instant UI feedback and intelligent caching.
* **Graceful Error Handling:** Comprehensive error states, loading skeletons, and interactive toast notifications.

---

## Screenshots

### Dashboard
![Dashboard Placeholder](https://via.placeholder.com/1200x800?text=Dashboard+View)

### Users
![Users Placeholder](https://via.placeholder.com/1200x800?text=Users+Management)

### Orders
![Orders Placeholder](https://via.placeholder.com/1200x800?text=Orders+Management)

### Login
![Login Placeholder](https://via.placeholder.com/1200x800?text=Login+Screen)

### Mobile View
![Mobile Placeholder](https://via.placeholder.com/400x800?text=Mobile+Responsive+View)

### Access Denied
![Access Denied Placeholder](https://via.placeholder.com/1200x800?text=Access+Denied+State)

### Loading State
![Loading Placeholder](https://via.placeholder.com/1200x800?text=Skeleton+Loading+State)

### Empty State
![Empty Placeholder](https://via.placeholder.com/1200x800?text=Empty+Data+State)

### Error State
![Error Placeholder](https://via.placeholder.com/1200x800?text=Graceful+Error+State)

---

## Tech Stack

### Frontend
* **Core:** React.js (Vite)
* **Styling:** Tailwind CSS
* **State & Data Fetching:** React Query (TanStack Query), Axios
* **Form Handling & Validation:** React Hook Form, Zod
* **Routing:** React Router DOM

### Backend
* **Core:** Node.js, Express.js
* **Database & ORM:** PostgreSQL, Prisma ORM
* **Authentication:** JSON Web Tokens (JWT), bcrypt
* **Validation:** Zod
* **Security Middleware:** Helmet, Express Rate Limit, CORS, Cookie Parser

---

## Architecture Overview

The system follows a modern client-server architecture with strict separation of concerns.

```text
[ React Frontend ] 
       │ (Axios HTTP Requests + JWT Bearer Token)
       ▼
[ REST API / Express.js ]
       │ (Auth & Permission Middleware Validation)
       ▼
[ Services Layer ]
       │ (Business Logic & Zod Payload Validation)
       ▼
[ Prisma ORM ]
       │ (Connection Pooling)
       ▼
[ PostgreSQL Database ]
```

### Authentication Flow
The application utilizes a secure, dual-token architecture. Upon successful login, the server issues a short-lived Access Token (passed to the client for API Authorization headers) and a long-lived Refresh Token (stored securely in an HTTP-only, secure cookie). When the access token expires, Axios interceptors seamlessly request a new token without disrupting the user experience.

### Authorization Flow
Permissions are modeled around a centralized matrix mapping Roles to Resources and Actions (e.g., `SUPER_ADMIN` -> `orders` -> `delete`). 
* **Frontend:** The `PermissionRoute` wrapper and `usePermissions` hook dynamically render or hide UI elements.
* **Backend:** The `requirePermission` middleware intercepts requests, checks the authenticated user's role against the matrix, and returns a `403 Forbidden` response if the criteria are not met.

---

## Folder Structure

```text
.
├── gatekeeper-backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   └── seed.js             # Initial database seed data
│   ├── src/
│   │   ├── config/             # Environment, Prisma, and Permissions matrix
│   │   ├── controllers/        # Route handlers
│   │   ├── middleware/         # Auth, Permission, and Error handling
│   │   ├── routes/             # Express API routes
│   │   ├── services/           # Business logic and DB queries
│   │   ├── validators/         # Zod schemas for payload validation
│   │   ├── app.js              # Express application setup
│   │   └── server.js           # Server entry point
│   └── package.json
│
├── gatekeeper-frontend/
│   ├── src/
│   │   ├── components/         # Reusable UI, Layouts, and Feature components
│   │   ├── hooks/              # Custom React hooks (Auth, Permissions)
│   │   ├── pages/              # Top-level route components
│   │   ├── queries/            # React Query hooks for data fetching
│   │   ├── routes/             # React Router configuration and guards
│   │   ├── services/           # Axios configuration and API interceptors
│   │   ├── App.jsx             # Main application component
│   │   └── main.jsx            # React DOM entry point
│   └── package.json
│
└── package.json                # Root workspace configuration
```

---

## User Roles

The system recognizes three primary roles, each strictly governed by the permission matrix.

| Role | Dashboard | Users | Orders | Reports | Settings |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **SUPER_ADMIN** | View, Edit, Delete | Create, View, Edit, Delete, Manage Roles | Create, View, Edit, Delete, Export | View, Export | View, Edit |
| **MANAGER** | View, Edit | *No Access* | Create, View, Edit, Export | View, Export | View (Read-Only) |
| **STAFF** | View | *No Access* | View (Read-Only) | *No Access* | *No Access* |

---

## Authentication Flow

1. **Login:** User submits credentials. Backend verifies bcrypt hash.
2. **Access Token:** Backend responds with a short-lived (15m) JWT access token payload.
3. **Refresh Token:** Backend attaches a long-lived (7d) HTTP-only cookie containing the refresh token.
4. **Session Restore:** On initial load, the frontend hits `/api/auth/me` using the access token. If expired, the Axios interceptor calls `/api/auth/refresh` to utilize the HTTP-only cookie to silently fetch a new access token.
5. **Logout:** Client clears local state and calls the logout endpoint to invalidate the refresh cookie.

---

## Permission System

Security is defined by a single source-of-truth permission matrix located in the backend configuration.

* **Backend Enforcement:** Every protected route is wrapped in `requirePermission('resource', 'action')`. If a `MANAGER` attempts to issue a `DELETE` request to `/api/orders/:id`, the middleware blocks the execution before the controller is ever reached.
* **Frontend Enforcement:** The client utilizes a custom `can(resource, action)` hook. This hook conditionally renders navigation items and action buttons. Top-level page routes are protected by a `<PermissionRoute>` component that redirects unauthorized users to an Access Denied state.

---

## User Management

The Users module is an exclusive feature for the Super Admin role. It allows full lifecycle management of the system's workforce.
* Secure creation of new employee accounts.
* In-place role promotion/demotion via a controlled dropdown.
* Account deactivation toggles to instantly revoke system access without deleting historical records.
* Form validation powered by Zod to ensure data integrity.

---

## Order Management

The Orders module serves as the primary operational interface for the business.
* **Pagination & Sorting:** Server-side pagination and column-based sorting to handle large datasets efficiently.
* **Search & Filtering:** Real-time text search and status-based filtering.
* **Role-Based Actions:** The interface adapts dynamically. Staff users see a read-only list. Managers can update statuses and edit details. Super Admins gain the destructive capability to delete records.
* **Creation Workflow:** A modal-based form for generating new orders and optionally assigning them to specific staff members.

---

## Dashboard

The Dashboard provides a high-level overview of system metrics, utilizing the same permission logic to filter visible data.
* **Summary Cards:** Aggregate metrics for Total Orders, Pending/Completed statuses, and Revenue. Super Admins receive additional cards (e.g., Total System Users).
* **Recent Orders:** A quick-glance table of the latest transactions.
* **Role-Specific Data:** The API automatically scopes dashboard data based on the requesting user's authorization level.

---

## Responsive Design

The application is built with a mobile-first approach using Tailwind CSS utility classes.
* **Desktop:** Full expanded sidebar with multi-column data tables and grid-based metric cards.
* **Tablet:** Fluid scaling of data tables and adjusted grid layouts to maintain readability.
* **Mobile:** The sidebar collapses into a hamburger menu. Complex tables transform into scrollable containers or stacked cards to ensure a seamless touch experience.

---

## Security Features

* **JWT & Refresh Token Rotation:** Secures sessions while mitigating token theft via short-lived access tokens.
* **HTTP-Only Cookies:** Protects refresh tokens from Cross-Site Scripting (XSS) attacks.
* **bcrypt Hashing:** Passwords are never stored in plain text; utilizing a high salt round for resistance against brute-force attacks.
* **Rate Limiting:** Global API rate limiting to prevent DDoS and automated brute-force attempts.
* **Zod Validation:** Strict runtime type checking on both the frontend forms and backend API payloads to prevent injection and malformed data.
* **Permission Middleware:** Failsafe authorization checks executing before any database interactions occur.
* **Helmet:** Configures secure HTTP headers out of the box.
* **CORS Protection:** Restricts API access to authorized frontend origins.

---

## API Overview

### Authentication
* `POST /api/auth/login` - Authenticate user and issue tokens.
* `POST /api/auth/logout` - Clear refresh token cookie.
* `POST /api/auth/refresh` - Issue new access token using refresh cookie.
* `GET /api/auth/me` - Retrieve current authenticated user profile.

### Users
* `GET /api/users` - List all users (Super Admin only).
* `POST /api/users` - Create a new user.
* `PUT /api/users/:id` - Update user details.
* `PATCH /api/users/:id/role` - Update user role.
* `PATCH /api/users/:id/status` - Toggle active status.
* `DELETE /api/users/:id` - Delete user.

### Orders
* `GET /api/orders` - List orders with pagination and filtering.
* `POST /api/orders` - Create a new order.
* `GET /api/orders/:id` - Retrieve specific order details.
* `PUT /api/orders/:id` - Update order details.
* `PATCH /api/orders/:id/status` - Update order workflow status.
* `DELETE /api/orders/:id` - Delete order.

### Dashboard
* `GET /api/dashboard/summary` - Retrieve high-level metrics and recent activity.

---

## Installation

### Prerequisites
* Node.js (v18+)
* PostgreSQL running locally or via Docker

### Backend Setup
```bash
cd gatekeeper-backend
npm install

# Configure environment variables (see below)
cp .env.example .env

# Push schema to the database and generate Prisma client
npx prisma db push

# Seed the database with test accounts and dummy data
npm run seed

# Start the development server
npm run dev
```

### Frontend Setup
```bash
cd gatekeeper-frontend
npm install

# Start the Vite development server
npm run dev
```

*(Optional)* You can also run both servers concurrently from the project root using `npm run dev`.

---

## Environment Variables

Create a `.env` file in the `gatekeeper-backend` directory with the following variables:

```env
# Database Connection String (PostgreSQL)
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/gatekeeper

# JWT Configuration
JWT_ACCESS_SECRET=your_super_secret_access_key
JWT_REFRESH_SECRET=your_super_secret_refresh_key
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Security & Server
BCRYPT_SALT_ROUNDS=12
PORT=4000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

* `DATABASE_URL`: The Prisma connection string pointing to your PostgreSQL instance.
* `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET`: Cryptographic keys used to sign the tokens. Must be kept secure.
* `BCRYPT_SALT_ROUNDS`: The cost factor for hashing passwords.
* `CORS_ORIGIN`: The URL of your frontend application to allow cross-origin requests.

---

## Database

The application utilizes **Prisma ORM** for type-safe database access and schema management.
* **Migration & Sync:** The schema is defined in `prisma/schema.prisma`. Running `npx prisma db push` synchronizes your local PostgreSQL database with the defined schema without requiring manual SQL migrations during development.
* **Seed Script:** The `npm run seed` command executes `prisma/seed.js`, wiping existing data and generating a fresh set of hierarchical user accounts and sample order data to facilitate immediate testing.

---

## Test Accounts

The following accounts are automatically generated when running the database seed command. All accounts use the same password.

**Password for all accounts:** `password123`

| Role | Email Address |
| :--- | :--- |
| **SUPER_ADMIN** | `admin@gatekeeper.com` |
| **MANAGER** | `manager1@gatekeeper.com` |
| **MANAGER** | `manager2@gatekeeper.com` |
| **STAFF** | `staff1@gatekeeper.com` |
| **STAFF** | `staff2@gatekeeper.com` |

---

## Production Readiness

This project is built with production deployment in mind:
* **Security Audit:** Protects against common OWASP vulnerabilities (XSS via HTTP-only cookies, CSRF mitigation via strict CORS, SQL Injection via Prisma ORM).
* **Performance Review:** Frontend utilizes React Query for aggressive caching and deduplication of requests. The backend leverages PostgreSQL connection pooling.
* **Accessibility:** Semantic HTML, ARIA labels on interactive elements, and accessible color contrasts.
* **Responsive Design:** Extensively tested across mobile, tablet, and desktop viewports to ensure zero horizontal scrolling or broken layouts.

---

## Future Improvements

* **Email Notifications:** Integrate a service like SendGrid or AWS SES to dispatch emails upon order status changes or new user registrations.
* **Advanced Activity Logging:** Implement a dedicated audit trail table in PostgreSQL to track who modified which resource and when.
* **Two-Factor Authentication (2FA):** Add an optional TOTP layer for Super Admin accounts to harden security.
* **Data Export:** Add CSV/Excel export functionality for the Orders and Reports tables.

---

## Learning Outcomes

This repository serves as a practical demonstration of several advanced engineering concepts:
* **Clean Architecture:** Strict separation between the API layer, business logic (services), and data access layer.
* **Advanced Authentication:** Moving beyond basic local storage tokens to implement secure, cookie-based refresh rotation.
* **Complex Authorization:** Designing and enforcing a scalable Permission Matrix that governs both frontend routing and backend API access.
* **Modern React Patterns:** Utilizing custom hooks, optimistic UI updates, and declarative routing.
* **Type-Safe Database Interactions:** Leveraging Prisma to guarantee data integrity between the Node.js runtime and PostgreSQL.

---

## License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## Author

**Senior Full Stack Engineer**  
Passionate about building secure, scalable, and intuitive web applications. Experienced in architecting enterprise-grade systems, mentoring developers, and maintaining high-quality open-source documentation.
