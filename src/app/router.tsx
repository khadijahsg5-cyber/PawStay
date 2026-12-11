import { createBrowserRouter, Outlet, type RouteObject } from 'react-router';
import { paths } from './paths';
import { AppStoreProvider } from '@/context/AppStore';
import { ToastProvider } from '@/context/ToastContext';
import { AuthProvider } from '@/features/account/AuthDialog';
import { AppLayout } from '@/components/layout/AppLayout';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ErrorPage } from '@/pages/ErrorPage';

/** Providers live inside the router so they can use navigation hooks. */
function Providers() {
  return (
    <ToastProvider>
      <AppStoreProvider>
        <AuthProvider>
          <Outlet />
        </AuthProvider>
      </AppStoreProvider>
    </ToastProvider>
  );
}

/**
 * Pages other than Home are code-split: React Router downloads a page's
 * JavaScript the first time someone navigates to it, keeping the first
 * load small.
 */
const page = (load: () => Promise<{ Component: React.ComponentType }>): Pick<RouteObject, 'lazy'> => ({ lazy: load });

export const routes: RouteObject[] = [
  {
    element: <Providers />,
    errorElement: <ErrorPage />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: paths.home, element: <HomePage /> },
          // BF-01 Pet Boarding Discovery and Reservation
          { path: paths.stays, ...page(() => import('@/pages/StaysPage').then((m) => ({ Component: m.StaysPage }))) },
          { path: '/stays/:facilityId', ...page(() => import('@/pages/FacilityPage').then((m) => ({ Component: m.FacilityPage }))) },
          { path: '/stays/:facilityId/reserve', ...page(() => import('@/pages/ReservePage').then((m) => ({ Component: m.ReservePage }))) },
          // BF-02 Community Adoption and Rehoming
          { path: paths.adoption, ...page(() => import('@/pages/AdoptPage').then((m) => ({ Component: m.AdoptPage }))) },
          { path: paths.newListing, ...page(() => import('@/pages/ListingFormPage').then((m) => ({ Component: m.ListingFormPage }))) },
          { path: '/adopt/:listingId', ...page(() => import('@/pages/ListingPage').then((m) => ({ Component: m.ListingPage }))) },
          { path: '/adopt/:listingId/edit', ...page(() => import('@/pages/ListingFormPage').then((m) => ({ Component: m.ListingFormPage }))) },
          // BF-03 Veterinary Clinic Discovery and Review Management
          { path: paths.vets, ...page(() => import('@/pages/VetsPage').then((m) => ({ Component: m.VetsPage }))) },
          { path: '/vets/:clinicId', ...page(() => import('@/pages/VetPage').then((m) => ({ Component: m.VetPage }))) },
          // Supporting functions
          { path: paths.saved, ...page(() => import('@/pages/SavedPage').then((m) => ({ Component: m.SavedPage }))) },
          { path: paths.account, ...page(() => import('@/pages/AccountPage').then((m) => ({ Component: m.AccountPage }))) },
          { path: '/account/:section', ...page(() => import('@/pages/AccountPage').then((m) => ({ Component: m.AccountPage }))) },
          { path: paths.styleGuide, ...page(() => import('@/pages/StyleGuidePage').then((m) => ({ Component: m.StyleGuidePage }))) },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routes, {
  basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/',
});
