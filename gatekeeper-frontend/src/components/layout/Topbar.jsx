import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';

export function Topbar({ title, onMenuToggle }) {
  const { user, logout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(function() {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return function() { document.removeEventListener('mousedown', handleClickOutside); };
  }, []);

  return (
    <header className='sticky top-0 z-20 bg-white border-b border-gray-200'>
      <div className='flex items-center justify-between h-16 px-4 sm:px-6'>
        <div className='flex items-center gap-3'>
          <button
            onClick={onMenuToggle}
            className='lg:hidden p-2 rounded-md text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500'
            aria-label='Toggle navigation menu'
          >
            <svg className='h-6 w-6' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M4 6h16M4 12h16M4 18h16' />
            </svg>
          </button>
          <h1 className='text-lg font-semibold text-gray-900 truncate'>{title || 'Dashboard'}</h1>
        </div>

        <div className='relative' ref={menuRef}>
          <button
            onClick={function() { setProfileOpen(function(p) { return !p; }); }}
            className='flex items-center gap-2 p-2 rounded-md text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500'
            aria-label='User menu'
            aria-expanded={profileOpen}
          >
            <div className='h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center'>
              <span className='text-sm font-medium text-indigo-700'>
                {(user?.name || 'U').charAt(0).toUpperCase()}
              </span>
            </div>
            <span className='hidden sm:block text-sm font-medium text-gray-700'>{user?.name || 'User'}</span>
          </button>

          {profileOpen && (
            <div className='absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50'>
              <div className='px-4 py-2 border-b border-gray-100'>
                <p className='text-sm font-medium text-gray-900 truncate'>{user?.name}</p>
                <p className='text-xs text-gray-500 truncate'>{user?.email}</p>
                <p className='text-xs text-gray-400 mt-0.5'>{user?.role}</p>
              </div>
              <button
                onClick={logout}
                className='w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-red-500'
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

