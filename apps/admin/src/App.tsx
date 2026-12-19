import type { ComponentType } from 'react'
import { createBrowserRouter, RouterProvider, type RouteObject } from 'react-router'
import type { Permission } from '@maison-ora/shared'
import { RequireAuth } from '@/features/auth/RequireAuth'
import { RequirePermission } from '@/features/auth/RequirePermission'
import { AdminLayout } from '@/layouts/AdminLayout'
import { LoginPage } from '@/pages/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { FullPageLoader } from '@/components/full-page-state'

/**
 * Each page is downloaded the first time it is opened, so signing in stays
 * fast and the chart library only loads with the dashboard.
 */
const page =
  <M extends Record<string, unknown>>(load: () => Promise<M>, name: keyof M & string, permission?: Permission) =>
  async (): Promise<Pick<RouteObject, 'Component'>> => {
    const Page = (await load())[name] as ComponentType
    return {
      Component: permission
        ? () => (
            <RequirePermission permission={permission}>
              <Page />
            </RequirePermission>
          )
        : Page,
    }
  }

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireAuth />,
    hydrateFallbackElement: <FullPageLoader />,
    children: [
      { path: 'orders/:id/invoice', lazy: page(() => import('@/pages/orders/InvoicePage'), 'InvoicePage') },
      {
        element: <AdminLayout />,
        children: [
          { index: true, lazy: page(() => import('@/pages/DashboardPage'), 'DashboardPage') },
          { path: 'orders', lazy: page(() => import('@/pages/orders/OrdersPage'), 'OrdersPage') },
          { path: 'orders/:id', lazy: page(() => import('@/pages/orders/OrderDetailPage'), 'OrderDetailPage') },
          { path: 'products', lazy: page(() => import('@/pages/products/ProductsPage'), 'ProductsPage') },
          { path: 'products/new', lazy: page(() => import('@/pages/products/ProductFormPage'), 'ProductFormPage', 'products:write') },
          { path: 'products/:id', lazy: page(() => import('@/pages/products/ProductFormPage'), 'ProductFormPage') },
          { path: 'categories', lazy: page(() => import('@/pages/CategoriesPage'), 'CategoriesPage') },
          { path: 'customers', lazy: page(() => import('@/pages/customers/CustomersPage'), 'CustomersPage', 'customers:read') },
          { path: 'customers/:id', lazy: page(() => import('@/pages/customers/CustomerDetailPage'), 'CustomerDetailPage', 'customers:read') },
          { path: 'messages', lazy: page(() => import('@/pages/MessagesPage'), 'MessagesPage', 'messages:read') },
          { path: 'newsletter', lazy: page(() => import('@/pages/SubscribersPage'), 'SubscribersPage', 'customers:read') },
          { path: 'staff', lazy: page(() => import('@/pages/StaffPage'), 'StaffPage', 'admins:manage') },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])

export function App() {
  return <RouterProvider router={router} />
}
