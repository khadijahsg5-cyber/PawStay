import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { router } from './app/router';
import { loadStoredLanguage } from './i18n/core';
import './styles/index.css';
import './styles/illustrations.css';

// Apply the saved language first (loading Arabic text if needed), so the
// first paint is already in the right language and direction.
void loadStoredLanguage().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  );
});
