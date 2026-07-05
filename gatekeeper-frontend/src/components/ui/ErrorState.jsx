export function ErrorState({ message, onRetry }) {
  return (
    <div className='text-center py-16'>
      <div className='mx-auto h-12 w-12 text-red-400 mb-4'>
        <svg className='h-12 w-12' fill='none' viewBox='0 0 24 24' stroke='currentColor' aria-hidden='true'>
          <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z' />
        </svg>
      </div>
      <h3 className='text-lg font-medium text-gray-900 mb-1'>Something went wrong</h3>
      <p className='text-sm text-gray-500 mb-6 max-w-sm mx-auto'>{message || 'An unexpected error occurred. Please try again.'}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className='inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
        >
          Try Again
        </button>
      )}
    </div>
  );
}

