import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import ErrorBanner from '../common/ErrorBanner';
import Toast from '../common/Toast';
import { useBoard } from '../../hooks/useBoard';
import Header from './Header';
import Sidebar from './Sidebar';

const PAGE_META = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Welcome back — here is a quick snapshot of your shared home.',
  },
  '/tasks': {
    title: 'Tasks',
    subtitle: 'Track shared chores, deadlines, and roommate responsibilities.',
  },
  '/groceries': {
    title: 'Groceries',
    subtitle: 'Manage household essentials and items needed on the next run.',
  },
};

function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const { error, refreshBoard, notification, dismissNotification } = useBoard();

  const meta = PAGE_META[pathname] || PAGE_META['/'];

  return (
    <div className="flex min-h-screen bg-slate-100/70 text-slate-900">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={meta.title}
          subtitle={meta.subtitle}
          onOpenSidebar={() => setIsSidebarOpen(true)}
        />

        <main className="flex-1">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <ErrorBanner message={error} onRetry={refreshBoard} />
            <Outlet />
          </div>
        </main>
      </div>

      <Toast notification={notification} onDismiss={dismissNotification} />
    </div>
  );
}

export default AppLayout;
