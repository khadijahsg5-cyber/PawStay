import { createBrowserRouter } from 'react-router';
import { paths } from './paths';
import { HomePage } from '@/pages/HomePage';
import { StyleGuidePage } from '@/pages/StyleGuidePage';
import { NotFoundPage } from '@/pages/NotFoundPage';

/**
 * Route table. Feature routes (stays, adoption, vets, account) are added as
 * each phase is implemented; the full planned map lives in ./paths.ts.
 */
export const router = createBrowserRouter([
  { path: paths.home, element: <HomePage /> },
  { path: paths.styleGuide, element: <StyleGuidePage /> },
  { path: '*', element: <NotFoundPage /> },
]);
