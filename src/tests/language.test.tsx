import { describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '@/app/router';
import { loadStoredLanguage } from '@/i18n/core';
import { readJSON, storageKey } from '@/services/storage';

function renderAt(url: string) {
  const router = createMemoryRouter(routes, { initialEntries: [url] });
  render(<RouterProvider router={router} />);
  return userEvent.setup();
}

describe('language switcher', () => {
  it('starts in English with a left-to-right page', async () => {
    renderAt('/');
    expect(await screen.findByRole('heading', { level: 1, name: /a cozy stay for your cat/i })).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute('lang', 'en');
    expect(document.documentElement).toHaveAttribute('dir', 'ltr');
  });

  it('switches to Arabic: rtl direction, Arabic headings, and remembers the choice', async () => {
    const user = renderAt('/');
    const [toggle] = await screen.findAllByRole('button', { name: 'العربية' });
    await user.click(toggle!);

    await waitFor(() => expect(document.documentElement).toHaveAttribute('lang', 'ar'));
    expect(document.documentElement).toHaveAttribute('dir', 'rtl');
    expect(await screen.findByRole('heading', { level: 1, name: /إقامة دافئة لقطّتك/ })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'English' }).length).toBeGreaterThan(0);
    expect(readJSON('language', 'en')).toBe('ar');
    expect(window.localStorage.getItem(storageKey('language'))).toBe('"ar"');
  });

  it('opens in Arabic after a reload when Arabic was chosen before', async () => {
    window.localStorage.setItem(storageKey('language'), '"ar"');
    await loadStoredLanguage(); // what happens on a fresh page load

    renderAt('/stays');
    expect(await screen.findByRole('heading', { level: 1, name: /ابحث عن إقامة/ })).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute('dir', 'rtl');
    // Seed data stays in English.
    expect(screen.getAllByRole('link', { name: /Whisker Lantern Cattery/i }).length).toBeGreaterThan(0);
  });
});
