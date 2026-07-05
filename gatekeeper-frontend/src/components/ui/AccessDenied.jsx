import { useNavigate } from 'react-router-dom';

export function AccessDenied() {
  const navigate = useNavigate();

  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-50 px-4'>
      <div className='text-center max-w-md'>
        <div className='mx-auto h-16 w-16 text-red-400 mb-6'>
          <svg className='h-16 w-16' fill='none' viewBox='0 0 24 24' stroke='currentColor' aria-hidden='true'>
            <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={1.5} d='M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636' />
          </svg>
        </div>
        <h1 className='text-2xl font-bold text-gray-900 mb-2'>Access Denied</h1>
        <p className='text-gray-500 mb-8'>
          You do not have permission to access this page. If you believe this is an error, please contact your administrator.
        </p>
        <div className='flex justify-center gap-4'>
          <button
            onClick={() => navigate(-1)}
            className='px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500'
          >
            Go Back
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className='px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

