import { useEffect, useRef } from 'react';

export function ConfirmationDialog({ isOpen, onClose, onConfirm, title, message, confirmLabel, cancelLabel, isLoading, variant }) {
  const cancelRef = useRef(null);
  const variantStyles = {
    danger: 'bg-red-600 hover:bg-red-700 focus:ring-red-500',
    primary: 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500',
  };

  useEffect(() => {
    if (isOpen && cancelRef.current) {
      cancelRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    function handleEscape(e) {
      if (e.key === 'Escape' && isOpen && !isLoading) {
        onClose();
      }
    }
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'
      onClick={(e) => { if (e.target === e.currentTarget && !isLoading) onClose(); }}
      role='dialog'
      aria-modal='true'
      aria-labelledby='confirm-dialog-title'
    >
      <div className='bg-white rounded-lg shadow-xl w-full max-w-sm mx-4 p-6'>
        <h3 id='confirm-dialog-title' className='text-lg font-semibold text-gray-900 mb-2'>{title || 'Confirm'}</h3>
        <p className='text-sm text-gray-600 mb-6'>{message || 'Are you sure?'}</p>
        <div className='flex justify-end gap-3'>
          <button
            ref={cancelRef}
            onClick={onClose}
            disabled={isLoading}
            className='px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500'
          >
            {cancelLabel || 'Cancel'}
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={'px-4 py-2 text-sm font-medium text-white rounded-md disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-offset-2 ' + (variantStyles[variant] || variantStyles.primary)}
          >
            {isLoading ? 'Processing...' : (confirmLabel || 'Confirm')}
          </button>
        </div>
      </div>
    </div>
  );
}

