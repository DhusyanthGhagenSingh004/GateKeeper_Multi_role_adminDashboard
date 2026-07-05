const PERMISSIONS = {
  SUPER_ADMIN: {
    dashboard: ['view', 'edit', 'delete'],
    users: ['create', 'view', 'edit', 'delete', 'export', 'manage_roles', 'activate_deactivate'],
    orders: ['create', 'view', 'edit', 'delete', 'export'],
    reports: ['view', 'export'],
    settings: ['view', 'edit'],
  },
  MANAGER: {
    dashboard: ['view', 'edit'],
    users: [],
    orders: ['create', 'view', 'edit', 'export'],
    reports: ['view', 'export'],
    settings: ['view'],
  },
  STAFF: {
    dashboard: ['view'],
    users: [],
    orders: ['view'],
    reports: [],
    settings: [],
  },
  GUEST: {
    dashboard: [],
    users: [],
    orders: [],
    reports: [],
    settings: [],
  },
};

function can(role, resource, action) {
  return Boolean(PERMISSIONS[role]?.[resource]?.includes(action));
}

module.exports = { PERMISSIONS, can };

