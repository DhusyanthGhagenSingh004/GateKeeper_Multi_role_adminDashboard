import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect, useRef } from 'react';
import { useUpdateOrder, useUpdateOrderStatus } from '../../queries/useOrders';
import { useUsers } from '../../queries/useUsers';
import toast from 'react-hot-toast';

const editSchema = z.object({
  customerName: z.string().min(1, 'Customer name is required').max(200),
  customerEmail: z.string().email('Valid email is required'),
  amount: z.coerce.number().positive('Amount must be positive'),
  assignedToId: z.string().optional().nullable(),
  status: z.enum(['PENDING', 'PROCESSING', 'COMPLETED', 'CANCELLED']),
});

export function OrderEditModal({ isOpen, onClose, order }) {
  const cancelRef = useRef(null);
  const updateOrder = useUpdateOrder();
  const updateStatus = useUpdateOrderStatus();
  const { data: users } = useUsers();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(editSchema),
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
    if (order) {
      reset({
        customerName: order.customerName || '',
        customerEmail: order.customerEmail || '',
        amount: Number(order.amount) || 0,
        assignedToId: order.assignedTo?.id || null,
        status: order.status || 'PENDING',
      });
    }
  }, [order, reset, isOpen]);

  async function onSubmit(data) {
    try {
      await updateOrder.mutateAsync({
        id: order.id,
        data: {
          customerName: data.customerName,
          customerEmail: data.customerEmail,
          amount: data.amount,
          assignedToId: data.assignedToId || null,
          status: data.status,
        },
      });
      toast.success('Order updated successfully');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update order');
    }
  }

  async function handleStatusChange(status) {
    try {
      await updateStatus.mutateAsync({ id: order.id, status });
      setValue('status', status);
      toast.success('Status updated');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update status');
    }
  }

  if (!isOpen || !order) return null;

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4'
      onClick={function(e) { if (e.target === e.currentTarget) onClose(); }}
      role='dialog'
      aria-modal='true'
      aria-labelledby='edit-order-title'
    >
      <div className='bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto'>
        <div className='px-6 py-4 border-b border-gray-200 sticky top-0 bg-white'>
          <h3 id='edit-order-title' className='text-lg font-semibold text-gray-900'>Edit Order</h3>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className='px-6 py-4 space-y-4'>
          <div>
            <label className='block text-sm font-medium text-gray-700'>Order Number</label>
            <p className='mt-1 text-sm font-mono text-gray-500 bg-gray-50 px-3 py-2 rounded border'>{order.orderNumber}</p>
          </div>

          <div>
            <label htmlFor='edit-customer-name' className='block text-sm font-medium text-gray-700'>Customer Name</label>
            <input
              id='edit-customer-name'
              type='text'
              {...register('customerName')}
              className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500'
            />
            {errors.customerName && <p className='mt-1 text-sm text-red-600'>{errors.customerName.message}</p>}
          </div>

          <div>
            <label htmlFor='edit-customer-email' className='block text-sm font-medium text-gray-700'>Customer Email</label>
            <input
              id='edit-customer-email'
              type='email'
              {...register('customerEmail')}
              className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500'
            />
            {errors.customerEmail && <p className='mt-1 text-sm text-red-600'>{errors.customerEmail.message}</p>}
          </div>

          <div>
            <label htmlFor='edit-amount' className='block text-sm font-medium text-gray-700'>Amount ($)</label>
            <input
              id='edit-amount'
              type='number'
              step='0.01'
              {...register('amount')}
              className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500'
            />
            {errors.amount && <p className='mt-1 text-sm text-red-600'>{errors.amount.message}</p>}
          </div>

          <div>
            <label htmlFor='edit-assigned' className='block text-sm font-medium text-gray-700'>Assigned To</label>
            <select
              id='edit-assigned'
              {...register('assignedToId')}
              className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500'
            >
              <option value=''>Unassigned</option>
              {users && users.map(function(u) {
                return <option key={u.id} value={u.id}>{u.name} ({u.email})</option>;
              })}
            </select>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-2'>Status</label>
            <div className='flex flex-wrap gap-2'>
              {['PENDING', 'PROCESSING', 'COMPLETED', 'CANCELLED'].map(function(s) {
                return (
                  <button
                    key={s}
                    type='button'
                    onClick={function() { handleStatusChange(s); }}
                    disabled={updateStatus.isPending}
                    className={'px-3 py-1.5 text-xs font-medium rounded-full border focus:outline-none focus:ring-2 focus:ring-indigo-500 ' + (order.status === s ? 'bg-indigo-100 text-indigo-700 border-indigo-300' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50')}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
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
              disabled={isSubmitting || updateOrder.isPending}
              className='px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-indigo-500'
            >
              {isSubmitting || updateOrder.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

