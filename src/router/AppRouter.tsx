import { Navigate, RouterProvider, createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { KioskPage } from '@/pages/KioskPage';
import { OperatorPage } from '@/pages/OperatorPage';
import { BoardPage } from '@/pages/BoardPage';
import { AdminPage } from '@/pages/AdminPage';

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <Navigate to="/kiosk" replace /> },
      { path: '/kiosk', element: <KioskPage /> },
      { path: '/operator', element: <OperatorPage /> },
      { path: '/board', element: <BoardPage /> },
      { path: '/admin', element: <AdminPage /> },
      { path: '*', element: <Navigate to="/kiosk" replace /> },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
