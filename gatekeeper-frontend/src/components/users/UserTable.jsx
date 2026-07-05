import { useState } from 'react';
import { useUpdateRole, useUpdateStatus, useDeleteUser } from '../../queries/useUsers';
import { ConfirmationDialog } from '../ui/ConfirmationDialog';
import { usePermissions } from '../../hooks/usePermissions';
import toast from 'react-hot-toast';

const ROLE_OPTIONS = ['STAFF', 'MANAGER', 'SUPER_ADMIN'];

export function UserTable({ users, onEdit }) {
  const [deleteId, setDeleteId] = useState(null);
  const { can } = usePermissions();
  const updateRole = useUpdateRole();
  const updateStatus = useUpdateStatus();
  const deleteUser = useDeleteUser();

  async function handleRoleChange(id, role) {
    try {
      await updateRole.mutateAsync({ id, role });
      toast.success('Role updated');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update role');
    }
  }

  async function handleToggleStatus(id, currentStatus) {
    try {
      await updateStatus.mutateAsync({ id, isActive: !currentStatus });
      toast.success('User ' + (currentStatus ? 'deactivated' : 'activated'));
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update status');
    }
  }

  async function handleDelete() {
    try {
      await deleteUser.mutateAsync(deleteId);
      toast.success('User deleted');
      setDeleteId(null);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete user');
    }
  }

  return (
    <>
      <div className='hidden md:block overflow-x-auto'>
        <table className='min-w-full divide-y divide-gray-200'>
          <thead className='bg-gray-50'>
            <tr>
              <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Name</th>
              <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Email</th>
              <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Role</th>
              <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Status</th>
              <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Created</th>
              <th className='px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider'>Actions</th>
            </tr>
          </thead>
          <tbody className='bg-white divide-y divide-gray-200'>
            {users.map(function(user) {
              return (
                <tr key={user.id} className='hover:bg-gray-50'>
                  <td className='px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900'>{user.name}</td>
                  <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-500'>{user.email}</td>
                  <td className='px-6 py-4 whitespace-nowrap text-sm'>
                    {can('users', 'manage_roles') ? (
                      <select
                        value={user.role}
                        onChange={function(e) { handleRoleChange(user.id, e.target.value); }}
                        className='border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500'
                      >
                        {ROLE_OPTIONS.map(function(r) {
                          return <option key={r} value={r}>{r}</option>;
                        })}
                      </select>
                    ) : (
                      <span className='inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-700'>{user.role}</span>
                    )}
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap text-sm'>
                    <button
                      onClick={function() { handleToggleStatus(user.id, user.isActive); }}
                      className={'inline-flex px-2 py-1 text-xs font-semibold rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 ' + (user.isActive ? 'bg-green-100 text-green-800 hover:bg-green-200 focus:ring-green-500' : 'bg-red-100 text-red-800 hover:bg-red-200 focus:ring-red-500')}
                    >
                      {user.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-500'>
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2'>
                    {can('users', 'edit') && (
                      <button
                        onClick={function() { onEdit(user); }}
                        className='text-indigo-600 hover:text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded'
                      >
                        Edit
                      </button>
                    )}
                    {can('users', 'delete') && (
                      <button
                        onClick={function() { setDeleteId(user.id); }}
                        className='text-red-600 hover:text-red-900 focus:outline-none focus:ring-2 focus:ring-red-500 rounded'
                      >
                        Delete
                      </button>
                    )}
                    {!can('users', 'edit') && !can('users', 'delete') && (
                      <span className='text-xs text-gray-400'>View only</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className='md:hidden space-y-3 p-4'>
        {users.map(function(user) {
          return (
            <div key={user.id} className='bg-white border border-gray-200 rounded-lg p-4 space-y-3'>
              <div className='flex items-start justify-between'>
                <div>
                  <p className='text-sm font-medium text-gray-900'>{user.name}</p>
                  <p className='text-xs text-gray-500'>{user.email}</p>
                </div>
                <div className='flex gap-2'>
                  {can('users', 'edit') && (
                    <button
                      onClick={function() { onEdit(user); }}
                      className='text-xs font-medium text-indigo-600 hover:text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded px-2 py-1'
                    >
                      Edit
                    </button>
                  )}
                  {can('users', 'delete') && (
                    <button
                      onClick={function() { setDeleteId(user.id); }}
                      className='text-xs font-medium text-red-600 hover:text-red-900 focus:outline-none focus:ring-2 focus:ring-red-500 rounded px-2 py-1'
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
              <div className='flex items-center gap-4 text-xs text-gray-500'>
                <span>Role: {user.role}</span>
                <button
                  onClick={function() { handleToggleStatus(user.id, user.isActive); }}
                  className={'inline-flex px-2 py-0.5 text-xs font-semibold rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 ' + (user.isActive ? 'bg-green-100 text-green-800 focus:ring-green-500' : 'bg-red-100 text-red-800 focus:ring-red-500')}
                >
                  {user.isActive ? 'Active' : 'Inactive'}
                </button>
              </div>
              <p className='text-xs text-gray-400'>Created: {new Date(user.createdAt).toLocaleDateString()}</p>
            </div>
          );
        })}
      </div>

      <ConfirmationDialog
        isOpen={!!deleteId}
        onClose={function() { setDeleteId(null); }}
        onConfirm={handleDelete}
        title='Confirm Delete'
        message='Are you sure you want to delete this user? This action cannot be undone.'
        confirmLabel='Delete'
        variant='danger'
        isLoading={deleteUser.isPending}
      />
    </>
  );
}

