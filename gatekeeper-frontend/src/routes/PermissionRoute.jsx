import { usePermissions } from '../hooks/usePermissions';
import { AccessDenied } from '../components/ui/AccessDenied';

export function PermissionRoute({ resource, action, children }) {
  const { can } = usePermissions();

  if (!can(resource, action)) {
    return <AccessDenied />;
  }

  return children;
}

