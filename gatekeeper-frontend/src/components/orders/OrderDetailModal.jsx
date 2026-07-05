import { useEffect, useRef } from 'react';

const STATUS_STYLES = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PROCESSING: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

export function OrderDetailModal({ isOpen, onClose, order }) {
  const closeRef = useRef(null);

  useEffect(function() {
    if (isOpen && closeRef.current) {
      closeRef.current.focus();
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

  if (!isOpen || !order) return null;

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4'
      onClick={function(e) { if (e.target === e.currentTarget) onClose(); }}
      role='dialog'
      aria-modal='true'
      aria-labelledby='order-detail-title'
    >
      <div className='bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto'>
        <div className='px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white'>
          <h3 id='order-detail-title' className='text-lg font-semibold text-gray-900'>Order Details</h3>
          <button
            ref={closeRef}
            onClick={onClose}
            className='text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded'
            aria-label='Close dialog'
          >
            <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M6 18L18 6M6 6l12 12' />
            </svg>
          </button>
        </div>

        <div className='px-6 py-4 space-y-4'>
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            <div>
              <label className='block text-xs font-medium text-gray-500'>Order Number</label>
              <p className='mt-1 text-sm font-mono text-gray-900'>{order.orderNumber}</p>
            </div>
            <div>
              <label className='block text-xs font-medium text-gray-500'>Status</label>
              <p className='mt-1'>
                <span className={'inline-flex px-2 py-1 text-xs font-semibold rounded-full ' + (STATUS_STYLES[order.status] || 'bg-gray-100 text-gray-800')}>{order.status}</span>
              </p>
            </div>
            <div>
              <label className='block text-xs font-medium text-gray-500'>Customer Name</label>
              <p className='mt-1 text-sm text-gray-900'>{order.customerName}</p>
            </div>
            <div>
              <label className='block text-xs font-medium text-gray-500'>Customer Email</label>
              <p className='mt-1 text-sm text-gray-900 break-all'>{order.customerEmail}</p>
            </div>
            <div>
              <label className='block text-xs font-medium text-gray-500'>Amount</label>
              <p className='mt-1 text-sm text-gray-900'>{order.amount ? Number(order.amount).toLocaleString('en-US', { style: 'currency', currency: 'USD' }) : '-'}</p>
            </div>
            <div>
              <label className='block text-xs font-medium text-gray-500'>Assigned To</label>
              <p className='mt-1 text-sm text-gray-900'>{order.assignedTo?.name || 'Unassigned'}</p>
            </div>
            <div>
              <label className='block text-xs font-medium text-gray-500'>Created By</label>
              <p className='mt-1 text-sm text-gray-900'>{order.createdBy?.name || '-'}</p>
            </div>
            <div>
              <label className='block text-xs font-medium text-gray-500'>Created</label>
              <p className='mt-1 text-sm text-gray-900'>{new Date(order.createdAt).toLocaleString()}</p>
            </div>
            <div className='col-span-1 sm:col-span-2'>
              <label className='block text-xs font-medium text-gray-500'>Last Updated</label>
              <p className='mt-1 text-sm text-gray-900'>{new Date(order.updatedAt).toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className='px-6 py-4 border-t border-gray-200 flex justify-end'>
          <button
            onClick={onClose}
            className='px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500'
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

