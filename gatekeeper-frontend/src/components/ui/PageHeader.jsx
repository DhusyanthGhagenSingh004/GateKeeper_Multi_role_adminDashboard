export function PageHeader({ title, description, children }) {
  return (
    <div className='sm:flex sm:items-center sm:justify-between mb-6'>
      <div className='min-w-0 flex-1'>
        <h1 className='text-2xl font-bold text-gray-900 truncate'>{title}</h1>
        {description && <p className='mt-1 text-sm text-gray-500'>{description}</p>}
      </div>
      {children && <div className='mt-4 sm:mt-0 flex items-center gap-3'>{children}</div>}
    </div>
  );
}

