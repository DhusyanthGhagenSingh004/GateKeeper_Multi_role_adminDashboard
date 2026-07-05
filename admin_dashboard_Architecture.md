# Multi-Role Admin Dashboard — Architecture Document

## Section 1 — Project Overview

This is a full-stack admin dashboard where three roles — **Super Admin**, **Manager**, and **Staff** — see different pages, different actions, and in some cases different data, based on their assigned role. The brief is explicit that this is not a "hide the button" exercise: permissions must be enforced in the backend, such that a Staff user calling `DELETE /api/orders/:id` directly from Postman gets rejected exactly the same as if they'd clicked a hidden button.

The single architectural decision that makes or breaks this project is **where the permission logic lives and how many times it gets defined**. A naive implementation defines "what Staff can do" in three different places — the sidebar component, the route guards, and the API controllers — and those three definitions drift out of sync the moment someone adds a feature and forgets one of them. This document is built around avoiding that: **one permission matrix, computed once on the backend, consumed everywhere else.** Every other decision (cookie-based auth, the `/me` endpoint shape, the sidebar config format) exists to serve that single source of truth. That's the differentiator worth explaining in an interview — not "I have three roles," but "I have one place where role-to-permission logic lives, and I can prove the backend enforces it independently of the UI."

A suggested project name for the repo/resume — **"GateKeeper"** — is used in a couple of places below (e.g. the load-test script name) purely as a placeholder; rename it to anything you like with a single find-and-replace, the same way we renamed SkyBook earlier.

---

## Section 2 — Tech Stack Table

| Layer | Technology | Why chosen |
| :--- | :--- | :--- |
| Frontend framework | React 18 (Vite) | Vite gives a fast dev server and build; React's component model fits the role-driven conditional UI naturally. |
| Routing | React Router v6 | Nested routes + a custom `<ProtectedRoute>` / `<PermissionRoute>` wrapper is the standard pattern for auth-gated SPAs. |
| Server state / data fetching | TanStack Query (React Query) v5 | Handles loading, error, empty, caching, and pagination state for free — directly maps to the "loading skeleton / empty state / error state" requirement instead of hand-rolling `useState` flags on every page. |
| Client state | React Context (`AuthContext`) | Auth/permission state is small and global — Context is sufficient. No Redux/Zustand needed; reaching for a global store library for one object (the current user + their permissions) would be unjustified complexity, the same reasoning SkyBook used to skip Redis. |
| Styling | Tailwind CSS | Utility classes make responsive breakpoints (sidebar collapse, card grid reflow) fast to express without a separate CSS file per component. |
| Forms & validation | React Hook Form + Zod | Zod schemas can be reused — the same schema that validates the "create order" form on the frontend can validate the request body on the backend, so validation rules are defined once, not twice. |
| Icons | Lucide React | Lightweight, tree-shakeable icon set for sidebar/nav icons. |
| Notifications | React Hot Toast | Surfaces API errors and success states without a custom toast system. |
| Backend runtime | Node.js (LTS) + Express.js | Required by the brief; Express's middleware chain is exactly the right shape for `authenticate → authorize → controller`. |
| ORM | Prisma | Type-safe query builder, built-in migrations, and a schema file that doubles as living documentation of the database — easier to keep correct than hand-written SQL or a heavier ORM like Sequelize for a project this size. |
| Database | PostgreSQL | Chosen over MongoDB (the brief allows either) because the core data — users with one role each, orders with foreign keys to the user who created/owns them, an audit log referencing both — is inherently relational. Foreign key constraints catch bugs (e.g. an order pointing at a deleted user) that MongoDB would silently allow. |
| Auth tokens | `jsonwebtoken` | Industry-standard JWT signing/verification for access and refresh tokens. |
| Password hashing | `bcrypt` | Standard, slow-by-design hashing to resist brute force on stolen password hashes. |
| Rate limiting | `express-rate-limit` | Throttles the login endpoint specifically, to resist credential brute-forcing. |
| Security headers | `helmet` | Sets sane default HTTP security headers (no extra config needed for most of them). |
| Logging | `morgan` (dev) | Request logging during development; pairs with the audit log table for security-relevant events specifically. |

---

## Section 3 — Database Schema

```prisma
// schema.prisma

enum Role {
  SUPER_ADMIN
  MANAGER
  STAFF
}

enum OrderStatus {
  PENDING
  PROCESSING
  COMPLETED
  CANCELLED
}

model User {
  id           String   @id @default(uuid())
  name         String
  email        String   @unique
  passwordHash String
  role         Role     @default(STAFF)
  isActive     Boolean  @default(true)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  ordersCreated  Order[]        @relation("OrdersCreatedBy")
  ordersAssigned Order[]        @relation("OrdersAssignedTo")
  refreshTokens  RefreshToken[]
  auditLogs      AuditLog[]
}

model Order {
  id           String      @id @default(uuid())
  orderNumber  String      @unique
  customerName String
  customerEmail String
  status       OrderStatus @default(PENDING)
  amount       Decimal     @db.Decimal(10, 2)

  createdById  String
  createdBy    User        @relation("OrdersCreatedBy", fields: [createdById], references: [id])

  assignedToId String?
  assignedTo   User?       @relation("OrdersAssignedTo", fields: [assignedToId], references: [id])

  createdAt    DateTime    @default(now())
  updatedAt    DateTime    @updatedAt

  @@index([status])
  @@index([createdAt])
}

model RefreshToken {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  tokenHash String
  expiresAt DateTime
  revoked   Boolean  @default(false)
  createdAt DateTime @default(now())

  @@index([userId])
}

model AuditLog {
  id           String   @id @default(uuid())
  userId       String?
  user         User?    @relation(fields: [userId], references: [id])
  action       String   // e.g. "order.delete", "user.role_change", "PERMISSION_DENIED"
  resourceType String?  // e.g. "order", "user"
  resourceId   String?
  metadata     Json?
  ipAddress    String?
  createdAt    DateTime @default(now())

  @@index([userId])
  @@index([action])
}
```

**Why the `AuditLog` table exists from day one, not as a "nice to have":** the brief's security requirement isn't just "enforce permissions" — it's implicitly "be able to prove you enforce them." Without a log, "Staff can't delete orders via Postman" is a claim you'd have to re-demonstrate live in every interview. With it, you query the table and show an actual row: `{action: "PERMISSION_DENIED", userId: <staff-id>, resourceType: "order", metadata: {attemptedAction: "delete"}}`, with a timestamp from when you tested it. That's the same "provable, not just claimed" upgrade SkyBook's k6 load test gave the concurrency claim.

**Why `RefreshToken` is its own table instead of just a long-lived JWT:** a single long-lived JWT can't be revoked before it expires — if a Super Admin deactivates a Staff account, a JWT already issued to that user keeps working until it naturally expires. Storing refresh tokens server-side means deactivating a user (or them logging out) can immediately invalidate their session by revoking the row, which a stateless-only JWT design cannot do.

---

## Section 4 — The Core Differentiator: One Permission Matrix, Computed Once

This is the single most important file in the project. It is the only place "what can Staff do" is ever written down.

```js
// src/config/permissions.js

const PERMISSIONS = {
  SUPER_ADMIN: {
    dashboard: ['view'],
    users:     ['view', 'create', 'edit', 'delete', 'manage_roles', 'activate_deactivate'],
    orders:    ['view', 'edit', 'delete'],
    reports:   ['view'],
    settings:  ['view', 'edit'],
  },
  MANAGER: {
    dashboard: ['view'],
    orders:    ['view', 'edit'],
    reports:   ['view'],
  },
  STAFF: {
    dashboard: ['view'],
    orders:    ['view'],
  },
};

function can(role, resource, action) {
  return Boolean(PERMISSIONS[role]?.[resource]?.includes(action));
}

module.exports = { PERMISSIONS, can };
```

**Backend enforcement — the actual security boundary:**

```js
// src/middleware/permission.middleware.js
const { can } = require('../config/permissions');
const { logAudit } = require('../services/audit.service');

function requirePermission(resource, action) {
  return async (req, res, next) => {
    if (can(req.user.role, resource, action)) {
      return next();
    }

    // Denied — log it. This is what makes the denial provable later,
    // not just assumed to have worked.
    await logAudit({
      userId: req.user.id,
      action: 'PERMISSION_DENIED',
      resourceType: resource,
      metadata: { attemptedAction: action },
      ipAddress: req.ip,
    });

    return res.status(403).json({ error: 'You do not have permission to perform this action.' });
  };
}

module.exports = { requirePermission };
```

```js
// src/routes/order.routes.js
router.get('/orders',          authenticate, requirePermission('orders', 'view'),   orderController.list);
router.get('/orders/:id',      authenticate, requirePermission('orders', 'view'),   orderController.getOne);
router.put('/orders/:id',      authenticate, requirePermission('orders', 'edit'),   orderController.update);
router.delete('/orders/:id',   authenticate, requirePermission('orders', 'delete'), orderController.remove);
```

This is the line that directly answers the brief's security requirement: a Staff user hitting `DELETE /orders/:id` from Postman never even reaches `orderController.remove` — `requirePermission('orders', 'delete')` rejects it with a 403 before any business logic runs, regardless of what the frontend does or doesn't render.

**Frontend consumption — never redefines the matrix, only asks the backend for the answer:**

```js
// GET /api/auth/me response
{
  "id": "uuid",
  "name": "Jane Manager",
  "role": "MANAGER",
  "permissions": {
    "dashboard": ["view"],
    "orders": ["view", "edit"],
    "reports": ["view"]
  }
}
```

The frontend stores this `permissions` object in `AuthContext` at login and never hardcodes its own copy of "what Manager can do." Every UI decision — which sidebar links render, which buttons show, which routes are reachable — reads from this one object:

```jsx
// src/hooks/usePermissions.js
import { useAuth } from '../context/AuthContext';

export function usePermissions() {
  const { user } = useAuth();
  const can = (resource, action) =>
    Boolean(user?.permissions?.[resource]?.includes(action));
  return { can };
}

// usage in a component
const { can } = usePermissions();
{can('orders', 'delete') && <DeleteButton onClick={...} />}
```

**Why a static config object instead of a database-backed `roles` / `permissions` / `role_permissions` table:** the brief defines exactly three fixed roles with fixed example permissions — there's no requirement for an admin to invent a fourth custom role at runtime. A DB-backed dynamic RBAC system would need its own CRUD UI, its own migrations, and its own caching strategy, none of which the brief asks for. That's complexity with no corresponding requirement to justify it — the same reasoning SkyBook used to skip Redis. If "custom roles" ever became a real requirement, the natural evolution is straightforward: replace the `Role` enum with a `roles` table, add a `role_permissions` join table, and change `can()` from an object lookup to a DB query (ideally cached) — the rest of the system (the middleware, the `/me` endpoint shape, the frontend hook) doesn't need to change at all, because they only ever depend on the *shape* of the permissions object, not how it's produced.

**Interview answer:**
"I have exactly one place that defines what each role can do — a permission matrix in the backend. The login endpoint computes the current user's permissions from it and returns them once; the frontend stores that and uses it for routing and UI, but never redefines the rules itself. Every API route is wrapped in a middleware that checks the same matrix before the controller runs, so even a direct Postman call to a restricted endpoint gets a 403 — and I log every denial to an audit table so I can prove that, not just claim it."

---

## Section 5 — System Architecture Overview

```
┌─────────────────────────┐
│      React SPA (Vite)    │
│  AuthContext + Permission│
│  hooks consume /me once  │
└────────────┬─────────────┘
             │  Axios (httpOnly cookies sent automatically)
             ▼
┌─────────────────────────────────────────────┐
│              Express.js API                  │
│                                               │
│  authenticate()  → verifies access-token cookie, attaches req.user
│  requirePermission(resource, action) → checks permissions.js, logs denials
│  controllers      → business logic only, assume permission already checked
└────────────┬──────────────────────────────────┘
             │  Prisma Client
             ▼
┌─────────────────────────┐
│   PostgreSQL              │
│   users / orders /        │
│   refresh_tokens /        │
│   audit_logs               │
└─────────────────────────┘
```

Every request that mutates or reveals role-sensitive data passes through the same two-stage gate: **authenticate** (who are you?) then **authorize** (are you allowed to do this specific thing?). No controller is ever trusted to do its own permission checking — that would reintroduce the "defined in three places" problem this whole design avoids.

---

## Section 6 — Backend Package Structure

```
src/
├── server.js                          -- App bootstrap, starts the HTTP server
├── app.js                             -- Express app: middleware registration, route mounting
│
├── config/
│   ├── permissions.js                 -- THE permission matrix (Section 4)
│   ├── env.js                         -- Centralized, validated env var loading
│   └── prisma.js                      -- Prisma client singleton
│
├── middleware/
│   ├── auth.middleware.js             -- authenticate(): verifies JWT cookie, attaches req.user
│   ├── permission.middleware.js       -- requirePermission(resource, action)
│   ├── error.middleware.js            -- Centralized error handler → consistent JSON error shape
│   └── rateLimiter.middleware.js      -- Login-route-specific rate limiting
│
├── routes/
│   ├── auth.routes.js
│   ├── user.routes.js
│   ├── order.routes.js
│   ├── dashboard.routes.js
│   └── report.routes.js
│
├── controllers/
│   ├── auth.controller.js             -- login, logout, refresh, me
│   ├── user.controller.js             -- CRUD + role assignment + activate/deactivate
│   ├── order.controller.js            -- list (pagination/search/filter/sort), get, update, delete
│   ├── dashboard.controller.js        -- role-scoped summary
│   └── report.controller.js
│
├── services/
│   ├── auth.service.js                -- token issuing/rotation, password verification
│   ├── audit.service.js               -- logAudit(), used by both the permission middleware and sensitive controllers
│   ├── user.service.js
│   └── order.service.js
│
├── validators/                        -- Zod schemas (mirrored on the frontend for the same forms)
│   ├── auth.schema.js
│   ├── user.schema.js
│   └── order.schema.js
│
└── utils/
    ├── jwt.js                         -- sign/verify helpers
    └── pagination.js                  -- shared page/limit/offset parsing for list endpoints
```

---

## Section 7 — Frontend Package Structure

```
src/
├── main.jsx
├── App.jsx                            -- Router setup
│
├── context/
│   └── AuthContext.jsx                -- user, permissions, login(), logout(), loading
│
├── hooks/
│   ├── useAuth.js                     -- Convenience wrapper around AuthContext
│   └── usePermissions.js              -- can(resource, action)
│
├── routes/
│   ├── ProtectedRoute.jsx             -- Redirects to /login if not authenticated
│   ├── PermissionRoute.jsx            -- Renders <AccessDenied/> if can() is false
│   └── routes.config.js               -- Single array: path, element, resource, action — also drives the sidebar (Section 10)
│
├── layouts/
│   └── DashboardLayout.jsx            -- Sidebar + Topbar + <Outlet/>, responsive shell
│
├── components/
│   ├── sidebar/
│   │   ├── Sidebar.jsx
│   │   └── SidebarLink.jsx
│   ├── ui/
│   │   ├── SkeletonCard.jsx           -- Loading state
│   │   ├── EmptyState.jsx             -- "No orders found" etc.
│   │   ├── ErrorState.jsx             -- API failure state
│   │   └── AccessDenied.jsx           -- 403 page
│   ├── orders/
│   │   ├── OrderTable.jsx
│   │   ├── OrderFilters.jsx           -- search + status filter + sort controls
│   │   ├── OrderDetailModal.jsx
│   │   └── Pagination.jsx
│   ├── users/
│   │   ├── UserTable.jsx
│   │   └── UserFormModal.jsx          -- Create/edit, role assignment, active toggle
│   └── dashboard/
│       └── SummaryCard.jsx
│
├── pages/
│   ├── LoginPage.jsx
│   ├── DashboardPage.jsx
│   ├── OrdersPage.jsx
│   ├── UsersPage.jsx
│   ├── ReportsPage.jsx
│   └── SettingsPage.jsx
│
├── services/
│   └── api.js                         -- Axios instance, base URL, withCredentials: true
│
└── queries/                           -- TanStack Query hooks, one per resource
    ├── useOrders.js                   -- list with page/search/filter/sort params
    ├── useOrder.js
    ├── useUsers.js
    └── useDashboardSummary.js
```

---

## Section 8 — Authentication & Session Design

**Why httpOnly cookies instead of `localStorage` for the JWT:** a token in `localStorage` is readable by any JavaScript running on the page — including an injected script from an XSS vulnerability anywhere else in the app. An `httpOnly` cookie is never exposed to JavaScript at all; the browser attaches it automatically on requests and the token simply isn't reachable by a malicious script. For an admin dashboard handling role assignment and order data, this is the right default, not an optional hardening step.

**Token design — short-lived access token, rotating refresh token:**

```js
// auth.service.js
async function login(email, password) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) throw new UnauthorizedError();

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new UnauthorizedError();

  const accessToken  = signAccessToken({ sub: user.id, role: user.role });   // 15 min
  const refreshToken = signRefreshToken({ sub: user.id });                  // 7 days

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: addDays(new Date(), 7),
    },
  });

  return { accessToken, refreshToken, user };
}
```

```js
// auth.controller.js — login
res.cookie('accessToken', accessToken, { httpOnly: true, secure: true, sameSite: 'lax', maxAge: 15 * 60 * 1000 });
res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: true, sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000 });
res.json({ user: { id: user.id, name: user.name, role: user.role } });
```

**Refresh rotation:** `POST /api/auth/refresh` checks the incoming refresh cookie's hash against the `RefreshToken` table, and if valid and not revoked, issues a *new* access/refresh pair and revokes the old refresh row. Rotating on every use means a stolen refresh token can only be replayed once before the legitimate user's next refresh invalidates it.

**Logout:** revokes the matching `RefreshToken` row server-side and clears both cookies — meaning logout actually ends the session, rather than just deleting a token the client could have kept anyway.

**Deactivation cascade:** when a Super Admin deactivates a user (`isActive = false`), the `authenticate` middleware re-checks `isActive` on every request (not just at login) — so a deactivated user's existing, still-valid access token stops working on its very next request, not just after it naturally expires 15 minutes later.

---

## Section 9 — API Endpoints & Permission Matrix

| Method | Path | Auth required | Permission required | Notes |
| :--- | :--- | :--- | :--- | :--- |
| POST | `/api/auth/login` | No | — | Rate-limited (5 attempts / 15 min / IP) |
| POST | `/api/auth/refresh` | Refresh cookie | — | Rotates token pair |
| POST | `/api/auth/logout` | Yes | — | Revokes refresh token |
| GET | `/api/auth/me` | Yes | — | Returns user + computed permissions object |
| GET | `/api/users` | Yes | `users:view` | Super Admin only |
| POST | `/api/users` | Yes | `users:create` | Super Admin only |
| GET | `/api/users/:id` | Yes | `users:view` | Super Admin only |
| PUT | `/api/users/:id` | Yes | `users:edit` | Super Admin only |
| PATCH | `/api/users/:id/role` | Yes | `users:manage_roles` | Super Admin only |
| PATCH | `/api/users/:id/status` | Yes | `users:activate_deactivate` | Activate/deactivate |
| DELETE | `/api/users/:id` | Yes | `users:delete` | Super Admin only |
| GET | `/api/orders` | Yes | `orders:view` | Staff, Manager, Super Admin — supports `?page&limit&search&status&sortBy&sortOrder` |
| GET | `/api/orders/:id` | Yes | `orders:view` | Staff, Manager, Super Admin |
| PUT | `/api/orders/:id` | Yes | `orders:edit` | Manager, Super Admin |
| PATCH | `/api/orders/:id/status` | Yes | `orders:edit` | Manager, Super Admin |
| DELETE | `/api/orders/:id` | Yes | `orders:delete` | Super Admin only |
| GET | `/api/dashboard/summary` | Yes | `dashboard:view` | Response shape varies by role server-side (Section 11) |
| GET | `/api/reports` | Yes | `reports:view` | Manager, Super Admin |
| GET | `/api/settings` | Yes | `settings:view` | Super Admin only |
| PUT | `/api/settings` | Yes | `settings:edit` | Super Admin only |

---

## Section 10 — Frontend Route & Sidebar Enforcement

Both the sidebar and the router read from the **same** config array — so a page can never be reachable in the router without also (correctly) appearing or not appearing in the sidebar; there's no second place for the two to drift apart.

```js
// routes.config.js
export const ROUTES = [
  { path: '/dashboard', label: 'Dashboard', icon: 'LayoutDashboard', element: <DashboardPage/>, resource: 'dashboard', action: 'view' },
  { path: '/users',     label: 'Users',     icon: 'Users',           element: <UsersPage/>,     resource: 'users',     action: 'view' },
  { path: '/orders',    label: 'Orders',    icon: 'Package',         element: <OrdersPage/>,    resource: 'orders',    action: 'view' },
  { path: '/reports',   label: 'Reports',   icon: 'BarChart3',        element: <ReportsPage/>,   resource: 'reports',   action: 'view' },
  { path: '/settings',  label: 'Settings',  icon: 'Settings',        element: <SettingsPage/>,  resource: 'settings',  action: 'view' },
];
```

```jsx
// PermissionRoute.jsx
function PermissionRoute({ resource, action, children }) {
  const { can } = usePermissions();
  if (!can(resource, action)) return <AccessDenied/>;
  return children;
}

// App.jsx
{ROUTES.map(({ path, element, resource, action }) => (
  <Route
    key={path}
    path={path}
    element={
      <ProtectedRoute>
        <PermissionRoute resource={resource} action={action}>{element}</PermissionRoute>
      </ProtectedRoute>
    }
  />
))}
```

```jsx
// Sidebar.jsx
{ROUTES
  .filter(({ resource, action }) => can(resource, action))
  .map(route => <SidebarLink key={route.path} {...route} />)}
```

A logged-out user hitting any of these paths is redirected to `/login` by `ProtectedRoute` before `PermissionRoute` ever runs. A logged-in Staff user manually navigating to `/users` passes `ProtectedRoute` (they are authenticated) but is stopped by `PermissionRoute`, which renders `<AccessDenied/>` instead of the page — this is the frontend half of the access-denied requirement; Section 4 already covers why the backend half doesn't depend on this frontend check at all.

---

## Section 11 — Order Management: Listing, Filtering, and Pagination

**Backend — one endpoint handles search, filter, sort, and pagination together:**

```js
// order.controller.js
async function list(req, res) {
  const { page = 1, limit = 10, search, status, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

  const where = {
    ...(search && {
      OR: [
        { orderNumber:  { contains: search, mode: 'insensitive' } },
        { customerName: { contains: search, mode: 'insensitive' } },
      ],
    }),
    ...(status && { status }),
  };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * limit,
      take: Number(limit),
    }),
    prisma.order.count({ where }),
  ]);

  res.json({
    data: orders,
    meta: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / limit) },
  });
}
```

**Frontend — TanStack Query owns loading/error/empty state, so the component doesn't manually track any of it:**

```jsx
// useOrders.js
export function useOrders(params) {
  return useQuery({
    queryKey: ['orders', params],
    queryFn: () => api.get('/orders', { params }).then(r => r.data),
    keepPreviousData: true, // smooth pagination — no flash of empty state between pages
  });
}

// OrdersPage.jsx
const { data, isLoading, isError } = useOrders({ page, search, status, sortBy, sortOrder });

if (isLoading) return <SkeletonCard count={5} />;
if (isError)   return <ErrorState onRetry={refetch} />;
if (!data?.data.length) return <EmptyState message="No orders found." />;
return <OrderTable orders={data.data} canEdit={can('orders','edit')} canDelete={can('orders','delete')} />;
```

Edit/delete buttons inside `OrderTable` are passed down as booleans already resolved from `usePermissions()` — the table component itself never imports the permission matrix directly, keeping the permission-checking logic in exactly one layer of the component tree.

---

## Section 12 — Dashboard Summary: Role-Scoped at the API, Not Just the UI

The brief specifically calls out that dashboard data — not just dashboard *buttons* — should depend on role. The easy mistake here is computing one big summary object on the backend and letting the frontend decide which cards to render from it. That's wrong: it means the *data* for a Super-Admin-only metric (like total user count) is still sent over the network to a Staff user's browser, even if the UI never displays it — visible in the Network tab to anyone who opens dev tools. The fix is to shape the response itself per role, server-side:

```js
// dashboard.controller.js
async function getSummary(req, res) {
  const { role, id: userId } = req.user;

  const [totalOrders, pendingOrders, completedOrders, recentOrders] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.order.count({ where: { status: 'COMPLETED' } }),
    prisma.order.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
  ]);

  const summary = { totalOrders, pendingOrders, completedOrders, recentOrders };

  if (role === 'SUPER_ADMIN') {
    summary.totalUsers = await prisma.user.count();
  }

  res.json(summary);
}
```

A Staff or Manager response simply never contains a `totalUsers` field at all — there's nothing for the frontend to accidentally render, and nothing sensitive sitting in a network response for a curious user to inspect. The frontend `SummaryCard` list is then just: render whichever fields are present in the response.

---

## Section 13 — UI States: Loading, Empty, Error, Access Denied

| State | Trigger | Component | Notes |
| :--- | :--- | :--- | :--- |
| Loading | `isLoading` from TanStack Query, on first fetch | `<SkeletonCard/>` | Shaped like the real content (table rows / summary cards) so there's no layout shift when data arrives |
| Empty | Successful fetch, zero results | `<EmptyState/>` | Distinct from error — "no orders match your filters" is not a failure |
| Error | `isError` from TanStack Query | `<ErrorState onRetry={refetch}/>` | Always offers a retry action, not just a dead-end message |
| Access Denied | `PermissionRoute` resolves `can() === false` | `<AccessDenied/>` | Rendered client-side for UX; the real enforcement already happened or didn't happen on the backend regardless of this component existing |

---

## Section 14 — Responsive Design

- **Desktop (≥1024px):** Fixed sidebar, always visible, full data tables with all columns.
- **Tablet (640–1023px):** Sidebar collapses to icon-only rail (labels hidden, tooltips on hover); table switches to a reduced column set, with secondary fields moved into the row-expand detail.
- **Mobile (<640px):** Sidebar becomes an off-canvas drawer triggered by a hamburger icon in the topbar, closing automatically on navigation; tables switch to a stacked card layout per row rather than a horizontal-scroll table, since horizontal scrolling on a data table is a common and avoidable mobile UX failure.
- Tailwind breakpoints (`sm:`, `md:`, `lg:`) drive all of the above — no separate mobile-specific component tree, just conditional classes on the same components.

---

## Section 15 — Security Hardening Checklist

- [ ] Passwords hashed with `bcrypt` (cost factor 12), never stored or logged in plaintext
- [ ] JWTs in `httpOnly`, `secure`, `sameSite: 'lax'` cookies — never in `localStorage`
- [ ] Refresh tokens stored server-side as hashes (not raw tokens) and rotated on every use
- [ ] `authenticate` middleware re-checks `isActive` on every request, not only at login
- [ ] Every state-changing route wrapped in `requirePermission(resource, action)` — no controller trusts the frontend
- [ ] Every permission denial logged to `AuditLog` with user, resource, attempted action, and IP
- [ ] Login endpoint rate-limited per IP to resist brute-forcing credentials
- [ ] All request bodies validated with Zod before touching the database — rejects malformed/unexpected fields rather than passing them through
- [ ] Prisma's parameterized queries used throughout — no raw string-concatenated SQL anywhere
- [ ] `helmet` applied globally for baseline HTTP security headers
- [ ] CORS configured with an explicit allow-list origin, not `*`, since cookies are in play

---

## Section 16 — Build Phases

### Phase 1 — Project Setup (2 hours)
- [ ] Initialize backend (Express, Prisma, PostgreSQL connection) and frontend (Vite + React + Tailwind)
- [ ] Set up Prisma schema (Section 3), run first migration
- [ ] Seed script: 1 Super Admin, 2 Managers, 3 Staff, ~20 sample orders across all statuses

### Phase 2 — Authentication (3 hours)
- [ ] Implement login, logout, refresh, and `/me` endpoints
- [ ] Implement `authenticate` middleware
- [ ] Build `LoginPage`, `AuthContext`, Axios instance with `withCredentials: true`
- [ ] **Test:** log in as each seeded role, confirm `/me` returns the correct permissions object for each

### Phase 3 — Permission System (2 hours)
- [ ] Build `permissions.js` matrix and `requirePermission` middleware
- [ ] Wire it into every route per the table in Section 9
- [ ] **Test:** as Staff, call `DELETE /api/orders/:id` directly via Postman — confirm 403, confirm a row appears in `AuditLog`

### Phase 4 — User Management (Super Admin) (3 hours)
- [ ] Backend CRUD + role assignment + activate/deactivate endpoints
- [ ] `UsersPage`, `UserTable`, `UserFormModal`
- [ ] **Test:** as Manager, confirm `/users` is unreachable in the UI and returns 403 directly from the API

### Phase 5 — Order Management (4 hours)
- [ ] Backend list endpoint with search/filter/sort/pagination (Section 11)
- [ ] `OrdersPage`, `OrderTable`, `OrderFilters`, `Pagination`, `OrderDetailModal`
- [ ] Edit and delete actions wired to `usePermissions()`
- [ ] **Test:** as Staff, confirm edit/delete buttons don't render; as Manager, confirm delete still doesn't render even though edit does

### Phase 6 — Dashboard Summary (2 hours)
- [ ] Role-scoped summary endpoint (Section 12)
- [ ] `DashboardPage`, `SummaryCard` grid
- [ ] **Test:** inspect the Network tab as a Staff user, confirm `totalUsers` is genuinely absent from the response body, not just hidden in the UI

### Phase 7 — UI States & Responsive Polish (2 hours)
- [ ] `SkeletonCard`, `EmptyState`, `ErrorState`, `AccessDenied` components
- [ ] Responsive sidebar (rail on tablet, drawer on mobile) and table → card collapse on mobile
- [ ] **Test:** throttle network in dev tools, confirm skeletons render before data; force an API error, confirm `ErrorState` with working retry

### Phase 8 — Security Hardening (2 hours)
- [ ] `helmet`, CORS allow-list, rate limiting on login, Zod validation on all write endpoints
- [ ] **Test:** hammer the login endpoint past the rate limit, confirm 429s start appearing

### Phase 9 — Documentation & Submission Prep (2 hours)
- [ ] README with setup instructions, `.env.example`, seed script usage
- [ ] Export a Postman collection covering every endpoint in Section 9, including at least one 403 example per restricted route
- [ ] Screenshots of all three roles' dashboard/sidebar views, and the 403 access-denied screen
- [ ] Meaningful, incremental Git commits (per phase above, not one giant commit)

---

## Section 17 — Interview Cheat Sheet

**"How do you actually enforce permissions, not just hide UI elements?"**
"Every protected route has a `requirePermission(resource, action)` middleware that checks the user's role against a single permission matrix before the controller runs. A Staff user calling a restricted endpoint directly — Postman, dev tools, doesn't matter — gets a 403 before any business logic executes. I also log every denial to an audit table, so I can show the actual record of a blocked attempt rather than just describe the behavior."

**"Why one permission matrix instead of checking role names directly in each controller?"**
"If 'can Manager edit orders' is checked with an `if (role === 'MANAGER' || role === 'SUPER_ADMIN')` scattered across multiple controllers, adding a new role or changing one role's access means hunting down every place that logic was duplicated. With one matrix, changing what Manager can do is a one-line change in one file, and every route, every sidebar item, and every button that depends on it updates automatically."

**"How does the frontend know what to show without re-implementing the permission rules?"**
"The backend computes the user's permissions object once, at login, and returns it from `/api/auth/me`. The frontend stores that and only ever reads from it — it never hardcodes its own copy of 'what can Manager do.' That matters because if the frontend had its own separate copy of the rules, the two copies could drift apart as the app changes, and a stale frontend rule could either show a button that's actually blocked on the backend, or hide one that should be available."

**"What would you add next if you had more time?"**
"First, a dynamic DB-backed role/permission system, if custom roles beyond the fixed three were ever needed — the current static matrix is intentionally the simplest thing that satisfies the actual requirement. Second, an audit log viewer page in the UI itself, since right now the log exists but you'd query the database directly to see it. Third, automated API tests (Jest + Supertest) asserting the 403 behavior for every restricted route, so the permission matrix is regression-tested rather than only manually verified."

### What Was Cut

| Feature | Why cut | What I'd say in an interview |
| :--- | :--- | :--- |
| Dynamic custom roles | No requirement for roles beyond the fixed three; adding DB-backed RBAC now would be unused complexity | "The static matrix is the simplest thing that satisfies the actual spec — I know exactly how I'd evolve it to a DB-backed model if custom roles became a real requirement." |
| Audit log viewer UI | The log exists and is queryable, but a dedicated admin page to browse it wasn't core to the brief | "The data is captured from day one — surfacing it in the UI is a small addition on top of something that already exists, not a redesign." |
| Automated tests | Time-boxed; manual testing per phase covers the same ground for a project this size | "I tested each permission boundary manually per phase, including direct API calls bypassing the UI — the next step would be turning those into Jest/Supertest assertions." |
| Email notifications (e.g. on role change) | Requires SMTP setup and async handling, orthogonal to the core permission-system focus | "Same reasoning as cutting email in other projects — it would prove I can wire up a mail service, not that I can design permission boundaries, which is the point of this project." |

---

## Section 18 — Submission Checklist

- [ ] **GitHub repository** — with the Git history reflecting the phases above, not a single commit
- [ ] **README** — setup steps (`.env` variables, `npm install`, migration command, seed command, how to run both frontend and backend)
- [ ] **Database schema / seed data** — `schema.prisma` plus the seed script, or an exported `.sql` dump
- [ ] **API documentation** — exported Postman collection covering every row in Section 9's table, with at least one example of a 403 response captured for a restricted action
- [ ] **Screenshots or deployed demo** — one screenshot per role showing their distinct sidebar/dashboard, plus the access-denied screen
- [ ] **Meaningful commits** — one logical unit of work per commit (e.g. "Add permission middleware and wire into order routes"), not "wip" or "fix"
