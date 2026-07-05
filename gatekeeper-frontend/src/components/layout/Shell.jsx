import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function Shell({ children, title }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className='min-h-screen bg-gray-50'>
      <Sidebar
        isOpen={sidebarOpen}
        onClose={function() { setSidebarOpen(false); }}
      />

      <div className='lg:pl-64'>
        <Topbar
          title={title}
          onMenuToggle={function() { setSidebarOpen(function(p) { return !p; }); }}
        />

        <main className='py-6 px-4 sm:px-6 lg:px-8'>
          {children}
        </main>
      </div>
    </div>
  );
}

