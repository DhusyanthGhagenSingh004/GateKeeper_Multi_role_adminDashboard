import { useState } from 'react';
import { useUsers } from '../queries/useUsers';
import { UserTable } from '../components/users/UserTable';
import { UserFormModal } from '../components/users/UserFormModal';
import { PageHeader } from '../components/ui/PageHeader';
import { SkeletonTable } from '../components/ui/SkeletonTable';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { usePermissions } from '../hooks/usePermissions';

export function UsersPage() {
  const { data: users, isLoading, isError, error, refetch } = useUsers();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const { can } = usePermissions();

  function handleOpenCreate() {
    setEditingUser(null);
    setIsModalOpen(true);
  }

  function handleOpenEdit(user) {
    setEditingUser(user);
    setIsModalOpen(true);
  }

  function handleCloseModal() {
    setIsModalOpen(false);
    setEditingUser(null);
  }

  return (
    <div>
      <PageHeader title='Users'>
        {can('users', 'create') && (
          <button
            onClick={handleOpenCreate}
            className='inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
          >
            Create User
          </button>
        )}
      </PageHeader>

      {isLoading && <SkeletonTable rows={5} cols={6} />}

      {isError && <ErrorState message={error?.message} onRetry={function() { refetch(); }} />}

      {!isLoading && !isError && users && users.length === 0 && (
        <EmptyState title='No users found' description='Create your first user to get started.' actionLabel='Create User' onAction={handleOpenCreate} />
      )}

      {!isLoading && !isError && users && users.length > 0 && (
        <div className='bg-white shadow rounded-lg overflow-hidden'>
          <UserTable users={users} onEdit={handleOpenEdit} />
        </div>
      )}

      <UserFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        user={editingUser}
      />
    </div>
  );
}

