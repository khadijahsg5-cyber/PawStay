import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '@/app/router';
import { addDays, todayISO } from '@/utils/dates';
import { readJSON } from '@/services/storage';
import type { Reservation, Review } from '@/types/models';

/**
 * Integration tests: render real routes with all providers and drive them
 * the way a user would (clicks and typing), then check the outcome and what
 * was persisted to LocalStorage.
 */

function renderAt(url: string) {
  const router = createMemoryRouter(routes, { initialEntries: [url] });
  const user = userEvent.setup();
  render(<RouterProvider router={router} />);
  return { user, router };
}

async function signInWithDemo(user: ReturnType<typeof userEvent.setup>) {
  const dialog = await screen.findByRole('dialog');
  await user.click(within(dialog).getByRole('button', { name: /use demo account/i }));
}

describe('UF-01 reservation request (BF-01)', () => {
  const checkIn = addDays(todayISO(), 20);
  const checkOut = addDays(todayISO(), 23);
  const url = `/stays/fac-sandcastle-lodge/reserve?checkIn=${checkIn}&checkOut=${checkOut}`;

  it('asks to sign in, then submits a request that is NOT shown as confirmed', async () => {
    const { user } = renderAt(url);

    await user.click(await screen.findByRole('button', { name: /sign in to continue/i }));
    await signInWithDemo(user);

    // Demo account comes with an eligible cat, preselected.
    expect(await screen.findByRole('heading', { name: /request a stay/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /mishmish/i })).toBeChecked();

    // Submitting without acknowledging requirements shows an error summary.
    await user.click(screen.getByRole('button', { name: /send request/i }));
    const summary = await screen.findByRole('alert');
    expect(summary).toHaveTextContent(/please confirm/i);

    // Acknowledge each facility requirement and submit.
    for (const name of [/vaccinations up to date/i, /health requirements/i, /cancellation terms/i]) {
      await user.click(screen.getByRole('checkbox', { name }));
    }
    await user.click(screen.getByRole('button', { name: /send request/i }));

    expect(await screen.findByRole('heading', { name: /request sent/i })).toBeInTheDocument();
    expect(screen.getAllByText(/awaiting facility/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/not a confirmed booking yet/i)).toBeInTheDocument();

    const saved = readJSON<Reservation[]>('reservations', []);
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ facilityId: 'fac-sandcastle-lodge', status: 'requested', checkIn, checkOut });
  });
});

describe('UF-04 clinic reviews (BF-03)', () => {
  it('creates, edits and deletes your own review', async () => {
    const { user } = renderAt('/vets/vet-feline-first');

    await user.click(await screen.findByRole('button', { name: /write a review/i }));
    await signInWithDemo(user);

    // After sign-in, the review dialog opens automatically.
    const form = await screen.findByRole('dialog', { name: /review feline first/i });
    await user.click(within(form).getByLabelText(/4 paws/i));
    await user.type(within(form).getByLabelText(/title/i), 'Calm and kind');
    await user.type(within(form).getByLabelText(/your review/i), 'Handled my shy cat very gently.');
    await user.click(within(form).getByRole('button', { name: /post review/i }));

    expect(await screen.findByRole('heading', { name: 'Calm and kind' })).toBeInTheDocument();
    expect(readJSON<Review[]>('reviews', [])).toHaveLength(1);

    // Edit
    await user.click(screen.getAllByRole('button', { name: /edit your review/i })[0]!);
    const editForm = await screen.findByRole('dialog', { name: /edit your review/i });
    const title = within(editForm).getByLabelText(/title/i);
    await user.clear(title);
    await user.type(title, 'Calm, kind and quick');
    await user.click(within(editForm).getByRole('button', { name: /save changes/i }));
    expect(await screen.findByRole('heading', { name: 'Calm, kind and quick' })).toBeInTheDocument();

    // Delete (with confirmation)
    await user.click(screen.getByRole('button', { name: /delete your review/i }));
    const confirm = await screen.findByRole('dialog', { name: /delete your review/i });
    await user.click(within(confirm).getByRole('button', { name: /delete review/i }));
    expect(screen.queryByRole('heading', { name: 'Calm, kind and quick' })).not.toBeInTheDocument();
    expect(readJSON<Review[]>('reviews', [])).toHaveLength(0);
  });
});

describe('UF-03 adoption listing lifecycle (BF-02)', () => {
  it('validates, publishes, and marks a listing as adopted', async () => {
    const { user } = renderAt('/adopt/new');
    await user.click(await screen.findByRole('button', { name: /sign in to continue/i }));
    await signInWithDemo(user);

    await user.click(await screen.findByRole('button', { name: /publish listing/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/add the pet's name/i);

    await user.type(screen.getByLabelText(/pet's name/i), 'Zaytoon');
    await user.selectOptions(screen.getByLabelText(/^district/i), 'Al Safa');
    await user.type(screen.getByLabelText(/health status/i), 'Healthy and vaccinated');
    await user.type(screen.getByLabelText(/reason for rehoming/i), 'Moving to a smaller flat abroad.');
    await user.click(screen.getByRole('button', { name: /publish listing/i }));

    expect(await screen.findByRole('heading', { name: /hi, i'm zaytoon/i })).toBeInTheDocument();
    expect(screen.getByText(/this is your listing/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /mark adopted/i }));
    const confirm = await screen.findByRole('dialog', { name: /mark zaytoon as adopted/i });
    await user.click(within(confirm).getByRole('button', { name: /yes, adopted/i }));

    expect(await screen.findByText(/has found a home/i)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /edit/i })).not.toBeInTheDocument();
  });
});
