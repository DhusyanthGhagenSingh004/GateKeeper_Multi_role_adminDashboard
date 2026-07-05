import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export function usePermissions() {
  const { user } = useContext(AuthContext);
  const permissions = user?.permissions || {};

  function can(resource, action) {
    return Boolean(permissions[resource]?.includes(action));
  }

  return { permissions, can };
}
