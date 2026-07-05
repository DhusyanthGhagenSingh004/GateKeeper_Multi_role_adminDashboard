import { useEffect, useRef } from 'react';

export function OrderDeleteDialog({ isOpen, onClose, order, onConfirm, isLoading }) {
  const cancelRef = useRef(null);

  useEffect(function() {
    if (isOpen && cancelRef.current) {
      cancelRef.current.focus();
    }
  }, [isOpen]);

  useEffect(function() {
    function handleEscape(e) {
      if (e.key === 'Escape' && isOpen && !isLoading) {
        onClose();
      }
    }
    document.addEventListener('keydown', handleEscape);
    return function() { document.removeEventListener('keydown', handleEscape); };
  }, [isOpen, isLoading, onClose]);

  if (!isOpen || !order) return null;

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4'
      onClick={function(e) { if (e.target === e.currentTarget && !isLoading) onClose(); }}
      role='dialog'
      aria-modal='true'
      aria-labelledby='delete-dialog-title'
    >
      <div className='bg-white rounded-lg shadow-xl w-full max-w-sm p-6'>
        <h3 id='delete-dialog-title' className='text-lg font-semibold text-gray-900 mb-2'>Confirm Delete</h3>
        <p className='text-sm text-gray-600 mb-2'>
          Are you sure you want to delete order <strong>{order.orderNumber}</strong>?
        </p>
        <p className='text-sm text-gray-500 mb-6'>This action cannot be undone.</p>
        <div className='flex justify-end gap-3'>
          <button
            ref={cancelRef}
            onClick={onClose}
            disabled={isLoading}
            className='px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-gray-500'
          >
            Cancel
          </button>
          <button
            onClick={function() { onConfirm(order); }}
            disabled={isLoading}
            className='px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-red-500'
          >
            {isLoading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

