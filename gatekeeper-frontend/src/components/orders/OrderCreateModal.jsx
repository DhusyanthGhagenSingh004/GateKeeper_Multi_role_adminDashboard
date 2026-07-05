import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect, useRef } from 'react';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import api from '../../services/api';
import { useUsers } from '../../queries/useUsers';
import toast from 'react-hot-toast';

const createSchema = z.object({
  customerName:  z.string().min(1, 'Customer name is required').max(200),
  customerEmail: z.string().email('Valid email is required'),
  amount:        z.coerce.number().positive('Amount must be a positive number'),
  assignedToId:  z.string().optional().nullable(),
  status:        z.enum(['PENDING', 'PROCESSING', 'COMPLETED', 'CANCELLED']).default('PENDING'),
});

function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => api.post('/api/orders', data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'summary'] });
    },
  });
}

export function OrderCreateModal({ isOpen, onClose }) {
  const cancelRef = useRef(null);
  const createOrder = useCreateOrder();
  const { data: users } = useUsers();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createSchema),
    defaultValues: { status: 'PENDING', assignedToId: '' },
  });

  useEffect(function () {
    if (isOpen && cancelRef.current) cancelRef.current.focus();
  }, [isOpen]);

  useEffect(function () {
    function handleEscape(e) {
      if (e.key === 'Escape' && isOpen) onClose();
    }
    document.addEventListener('keydown', handleEscape);
    return function () { document.removeEventListener('keydown', handleEscape); };
  }, [isOpen, onClose]);

  useEffect(function () {
    if (isOpen) reset({ status: 'PENDING', assignedToId: '' });
  }, [isOpen, reset]);

  async function onSubmit(data) {
    try {
      await createOrder.mutateAsync({
        customerName:  data.customerName,
        customerEmail: data.customerEmail,
        amount:        data.amount,
        assignedToId:  data.assignedToId || null,
        status:        data.status,
      });
      toast.success('Order created successfully');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create order');
    }
  }

  if (!isOpen) return null;

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4'
      onClick={function (e) { if (e.target === e.currentTarget) onClose(); }}
      role='dialog'
      aria-modal='true'
      aria-labelledby='create-order-title'
    >
      <div className='bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto'>
        <div className='px-6 py-4 border-b border-gray-200 sticky top-0 bg-white'>
          <h3 id='create-order-title' className='text-lg font-semibold text-gray-900'>
            Create Order
          </h3>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className='px-6 py-4 space-y-4'>
          <div>
            <label htmlFor='create-customer-name' className='block text-sm font-medium text-gray-700'>
              Customer Name
            </label>
            <input
              id='create-customer-name'
              type='text'
              {...register('customerName')}
              className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500'
              placeholder='John Doe'
            />
            {errors.customerName && <p className='mt-1 text-sm text-red-600'>{errors.customerName.message}</p>}
          </div>

          <div>
            <label htmlFor='create-customer-email' className='block text-sm font-medium text-gray-700'>
              Customer Email
            </label>
            <input
              id='create-customer-email'
              type='email'
              {...register('customerEmail')}
              className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500'
              placeholder='john@example.com'
            />
            {errors.customerEmail && <p className='mt-1 text-sm text-red-600'>{errors.customerEmail.message}</p>}
          </div>

          <div>
            <label htmlFor='create-amount' className='block text-sm font-medium text-gray-700'>
              Amount ($)
            </label>
            <input
              id='create-amount'
              type='number'
              step='0.01'
              min='0'
              {...register('amount')}
              className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500'
              placeholder='0.00'
            />
            {errors.amount && <p className='mt-1 text-sm text-red-600'>{errors.amount.message}</p>}
          </div>

          <div>
            <label htmlFor='create-assigned' className='block text-sm font-medium text-gray-700'>
              Assign To (optional)
            </label>
            <select
              id='create-assigned'
              {...register('assignedToId')}
              className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500'
            >
              <option value=''>Unassigned</option>
              {users && users.map(function (u) {
                return <option key={u.id} value={u.id}>{u.name} ({u.email})</option>;
              })}
            </select>
          </div>

          <div>
            <label htmlFor='create-status' className='block text-sm font-medium text-gray-700'>
              Initial Status
            </label>
            <select
              id='create-status'
              {...register('status')}
              className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500'
            >
              <option value='PENDING'>PENDING</option>
              <option value='PROCESSING'>PROCESSING</option>
              <option value='COMPLETED'>COMPLETED</option>
              <option value='CANCELLED'>CANCELLED</option>
            </select>
          </div>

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
              disabled={isSubmitting || createOrder.isPending}
              className='px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-indigo-500'
            >
              {isSubmitting || createOrder.isPending ? 'Creating…' : 'Create Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
