import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

// Map pathnames to breadcrumb configs
function useBreadcrumbs(pathname: string) {
  const map: Record<string, { label: string; to?: string }[]> = {
    '/dashboard': [{ label: 'Dashboard' }],
    '/lost-items': [{ label: 'Lost Items' }],
    '/lost-items/new': [{ label: 'Lost Items', to: '/lost-items' }, { label: 'Report Lost Item' }],
    '/found-items': [{ label: 'Found Items' }],
    '/found-items/new': [{ label: 'Found Items', to: '/found-items' }, { label: 'Report Found Item' }],
    '/claims': [{ label: 'My Claims' }],
    '/claims/new': [{ label: 'Claims', to: '/claims' }, { label: 'Submit Claim' }],
    '/profile': [{ label: 'Profile' }],
    '/settings': [{ label: 'Settings' }],
    '/admin/users': [{ label: 'Admin' }, { label: 'User Management' }],
    '/admin/claims': [{ label: 'Admin' }, { label: 'Claim Management' }],
  };

  // Handle dynamic routes like /lost-items/:id
  if (pathname.startsWith('/lost-items/') && pathname !== '/lost-items/new') {
    return [{ label: 'Lost Items', to: '/lost-items' }, { label: 'Details' }];
  }
  if (pathname.startsWith('/found-items/') && pathname !== '/found-items/new') {
    return [{ label: 'Found Items', to: '/found-items' }, { label: 'Details' }];
  }
  if (pathname.startsWith('/lost-items/') && pathname.endsWith('/edit')) {
    return [{ label: 'Lost Items', to: '/lost-items' }, { label: 'Edit' }];
  }
  if (pathname.startsWith('/found-items/') && pathname.endsWith('/edit')) {
    return [{ label: 'Found Items', to: '/found-items' }, { label: 'Edit' }];
  }

  return map[pathname] ?? [{ label: 'Page' }];
}

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const breadcrumbs = useBreadcrumbs(location.pathname);

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
          breadcrumbs={breadcrumbs}
        />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
