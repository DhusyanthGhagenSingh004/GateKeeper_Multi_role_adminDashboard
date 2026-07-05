export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className='text-center py-16'>
      {Icon && (
        <div className='mx-auto h-12 w-12 text-gray-400 mb-4'>
          <Icon className='h-12 w-12' aria-hidden='true' />
        </div>
      )}
      <h3 className='text-lg font-medium text-gray-900 mb-1'>{title || 'No data found'}</h3>
      {description && <p className='text-sm text-gray-500 mb-6 max-w-sm mx-auto'>{description}</p>}
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className='inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

