import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect, useRef } from 'react';
import { useCreateUser, useUpdateUser } from '../../queries/useUsers';
import toast from 'react-hot-toast';

const createSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Valid email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['SUPER_ADMIN', 'MANAGER', 'STAFF']),
});

const editSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Valid email is required'),
});

export function UserFormModal({ isOpen, onClose, user }) {
  const cancelRef = useRef(null);
  const isEdit = !!user;
  const schema = isEdit ? editSchema : createSchema;

  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: isEdit ? { name: user.name, email: user.email } : { role: 'STAFF' },
  });

  useEffect(function() {
    if (isOpen && cancelRef.current) {
      cancelRef.current.focus();
    }
  }, [isOpen]);

  useEffect(function() {
    function handleEscape(e) {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    }
    document.addEventListener('keydown', handleEscape);
    return function() { document.removeEventListener('keydown', handleEscape); };
  }, [isOpen, onClose]);

  useEffect(function() {
    if (isEdit) {
      reset({ name: user.name, email: user.email });
    } else {
      reset({ name: '', email: '', password: '', role: 'STAFF' });
    }
  }, [isEdit, user, reset, isOpen]);

  async function onSubmit(data) {
    try {
      if (isEdit) {
        await updateMutation.mutateAsync({ id: user.id, data: { name: data.name, email: data.email } });
        toast.success('User updated successfully');
      } else {
        await createMutation.mutateAsync(data);
        toast.success('User created successfully');
      }
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Operation failed');
    }
  }

  if (!isOpen) return null;

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4'
      onClick={function(e) { if (e.target === e.currentTarget) onClose(); }}
      role='dialog'
      aria-modal='true'
      aria-labelledby={isEdit ? 'edit-user-title' : 'create-user-title'}
    >
      <div className='bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto'>
        <div className='px-6 py-4 border-b border-gray-200 sticky top-0 bg-white'>
          <h3 id={isEdit ? 'edit-user-title' : 'create-user-title'} className='text-lg font-semibold text-gray-900'>
            {isEdit ? 'Edit User' : 'Create User'}
          </h3>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className='px-6 py-4 space-y-4'>
          <div>
            <label htmlFor='user-name' className='block text-sm font-medium text-gray-700'>Name</label>
            <input
              id='user-name'
              type='text'
              {...register('name')}
              className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500'
            />
            {errors.name && <p className='mt-1 text-sm text-red-600'>{errors.name.message}</p>}
          </div>

          <div>
            <label htmlFor='user-email' className='block text-sm font-medium text-gray-700'>Email</label>
            <input
              id='user-email'
              type='email'
              {...register('email')}
              className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500'
            />
            {errors.email && <p className='mt-1 text-sm text-red-600'>{errors.email.message}</p>}
          </div>

          {!isEdit && (
            <>
              <div>
                <label htmlFor='user-password' className='block text-sm font-medium text-gray-700'>Password</label>
                <input
                  id='user-password'
                  type='password'
                  {...register('password')}
                  className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500'
                />
                {errors.password && <p className='mt-1 text-sm text-red-600'>{errors.password.message}</p>}
              </div>

              <div>
                <label htmlFor='user-role' className='block text-sm font-medium text-gray-700'>Role</label>
                <select
                  id='user-role'
                  {...register('role')}
                  className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500'
                >
                  <option value='STAFF'>Staff</option>
                  <option value='MANAGER'>Manager</option>
                  <option value='SUPER_ADMIN'>Super Admin</option>
                </select>
                {errors.role && <p className='mt-1 text-sm text-red-600'>{errors.role.message}</p>}
              </div>
            </>
          )}

          <div className='flex justify-end gap-3 pt-2 border-t border-gray-100'>
            <button
              ref={cancelRef}
              type='button'
              onClick={onClose}
              className='px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500'
            >
              Cancel
            </button>
            <button
              type='submit'
              disabled={isSubmitting || createMutation.isPending || updateMutation.isPending}
              className='px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-indigo-500'
            >
              {isSubmitting || createMutation.isPending || updateMutation.isPending ? 'Saving...' : (isEdit ? 'Save Changes' : 'Create User')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

