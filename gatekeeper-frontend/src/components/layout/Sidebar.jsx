import { NavLink } from 'react-router-dom';
import { usePermissions } from '../../hooks/usePermissions';
import { ROUTES } from '../../routes/routes.config.jsx';

export function Sidebar({ isOpen, onClose }) {
  const { can } = usePermissions();

  const visibleItems = ROUTES.filter(function(item) {
    return can(item.resource, item.action);
  });

  return (
    <>
      {isOpen && (
        <div
          className='fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden'
          onClick={onClose}
          aria-hidden='true'
        />
      )}

      <aside
        className={
          'fixed top-0 left-0 z-40 h-full bg-white border-r border-gray-200 transition-all duration-300 ease-in-out ' +
          (isOpen ? 'translate-x-0 w-64' : '-translate-x-full w-64') +
          ' lg:translate-x-0 lg:w-64'
        }
        aria-label='Sidebar navigation'
      >
        <div className='flex items-center h-16 px-6 border-b border-gray-200'>
          <NavLink to='/dashboard' className='text-xl font-bold text-gray-900'>
            GateKeeper
          </NavLink>
        </div>

        <nav className='mt-4 px-3 space-y-1'>
          {visibleItems.map(function(item) {
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={function({ isActive }) {
                  return 'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ' + (isActive ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900');
                }}
                aria-label={item.label}
              >
                <svg className='h-5 w-5 flex-shrink-0' fill='none' viewBox='0 0 24 24' stroke='currentColor' aria-hidden='true'>
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d={item.icon} />
                </svg>
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

