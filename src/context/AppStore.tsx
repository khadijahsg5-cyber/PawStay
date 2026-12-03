import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import type { AdoptionInquiry, AdoptionListing, ListingStatus, Pet, Reservation, Review, ReviewTargetType, SavedItem, SavedItemType, User } from '@/types/models';
import { usePersistentState } from '@/hooks/usePersistentState';
import { clearAllPawStayData, writeJSON } from '@/services/storage';
import { getLanguage, LANGUAGE_STORAGE_NAME } from '@/i18n/core';
import { createId, nowISO } from '@/services/id';
import { LISTINGS } from '@/data/listings';
import { SEED_REVIEWS } from '@/data/reviews';
import * as reviewLogic from '@/features/reviews/logic';
import * as adoptionLogic from '@/features/adoption/logic';
import { canCancel } from '@/features/boarding/logic';
import { msg, type Message } from '@/i18n/messages';
import { toggleSaved as toggleSavedLogic, type PetInput, type RegisterInput } from '@/features/account/logic';

/**
 * The single client-side "database" of the prototype.
 *
 * - Seed data (facilities, clinics, community listings & reviews) comes from
 *   src/data and is never written to storage.
 * - Records the user creates are kept in separate persisted slices and
 *   merged with seed data when read.
 * - All rules live in the feature `logic.ts` files; this file only wires
 *   them to React state and LocalStorage.
 */

type Result = { ok: true } | { ok: false; error: Message };

const SEED_LISTING_IDS = new Set(LISTINGS.map((l) => l.id));
const SEED_REVIEW_IDS = new Set(SEED_REVIEWS.map((r) => r.id));

export const DEMO_USER_EMAIL = 'sara.demo@pawstay.example';
const GOOGLE_DEMO_EMAIL = 'google.demo@pawstay.example';

interface AppStore {
  user: User | null;
  users: User[];
  myPets: Pet[];
  pets: Pet[];
  reservations: Reservation[];
  myReservations: Reservation[];
  listings: AdoptionListing[];
  inquiries: AdoptionInquiry[];
  reviews: Review[];
  saved: SavedItem[];

  register(input: RegisterInput): Result;
  signIn(email: string): Result;
  signInDemo(): void;
  signInWithGoogleDemo(): void;
  signOut(): void;
  updateProfile(changes: Partial<Pick<User, 'fullName' | 'phone' | 'district'>>): void;

  savePet(input: PetInput, petId?: string): Pet;
  deletePet(petId: string): Result;

  addReservation(reservation: Reservation): void;
  cancelReservation(reservationId: string): Result;
  simulateFacilityResponse(reservationId: string, status: 'confirmed' | 'declined'): void;

  createListing(input: adoptionLogic.ListingInput): { ok: true; listing: AdoptionListing } | { ok: false; error: Message };
  updateListing(listingId: string, input: adoptionLogic.ListingInput): Result;
  setListingStatus(listingId: string, status: ListingStatus): Result;
  removeListing(listingId: string): Result;

  sendInquiry(listingId: string, input: adoptionLogic.InquiryInput): Result;
  withdrawInquiry(inquiryId: string): void;

  createReview(targetType: ReviewTargetType, targetId: string, input: reviewLogic.ReviewInput): Result;
  updateReview(reviewId: string, input: reviewLogic.ReviewInput): Result;
  deleteReview(reviewId: string): Result;

  toggleSaved(itemType: SavedItemType, itemId: string): boolean;

  resetDemo(): void;
}

const StoreContext = createContext<AppStore | null>(null);

const notSignedIn = { ok: false as const, error: msg('signInFirst') };

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = usePersistentState<User[]>('users', []);
  const [sessionUserId, setSessionUserId] = usePersistentState<string | null>('session', null);
  const [pets, setPets] = usePersistentState<Pet[]>('pets', []);
  const [reservations, setReservations] = usePersistentState<Reservation[]>('reservations', []);
  const [userListings, setUserListings] = usePersistentState<AdoptionListing[]>('listings', []);
  const [inquiries, setInquiries] = usePersistentState<AdoptionInquiry[]>('inquiries', []);
  const [userReviews, setUserReviews] = usePersistentState<Review[]>('reviews', []);
  const [saved, setSaved] = usePersistentState<SavedItem[]>('saved', []);

  const user = users.find((u) => u.id === sessionUserId) ?? null;
  const listings = useMemo(() => [...LISTINGS, ...userListings], [userListings]);
  const reviews = useMemo(() => [...SEED_REVIEWS, ...userReviews], [userReviews]);

  // --- auth ---------------------------------------------------------------

  const upsertUser = useCallback(
    (email: string, make: () => User) => {
      const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (existing) {
        setSessionUserId(existing.id);
        return existing;
      }
      const created = make();
      setUsers((u) => [...u, created]);
      setSessionUserId(created.id);
      return created;
    },
    [users, setUsers, setSessionUserId],
  );

  const register = useCallback(
    (input: RegisterInput): Result => {
      const email = input.email.trim();
      if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) return { ok: false, error: msg('accountExists') };
      upsertUser(email, () => ({ id: createId('usr'), fullName: input.fullName.trim(), email, authProvider: 'email', createdAt: nowISO() }));
      return { ok: true };
    },
    [users, upsertUser],
  );

  const signIn = useCallback(
    (email: string): Result => {
      const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!found) return { ok: false, error: msg('noAccount') };
      setSessionUserId(found.id);
      return { ok: true };
    },
    [users, setSessionUserId],
  );

  const signInDemo = useCallback(() => {
    const created = upsertUser(DEMO_USER_EMAIL, () => ({
      id: createId('usr'),
      fullName: 'Sara (demo)',
      email: DEMO_USER_EMAIL,
      district: 'Al Rawdah',
      authProvider: 'email',
      createdAt: nowISO(),
    }));
    // Give the demo account a ready-made cat so the reservation flow can be tried immediately.
    setPets((all) =>
      all.some((p) => p.ownerId === created.id)
        ? all
        : [
            ...all,
            {
              id: createId('pet'),
              ownerId: created.id,
              name: 'Mishmish',
              species: 'cat',
              breed: 'Domestic shorthair',
              ageMonths: 26,
              gender: 'female',
              weightKg: 4.2,
              isNeutered: true,
              vaccinationsUpToDate: true,
              temperament: 'Curious, a little shy with strangers',
              avatar: { species: 'cat', coat: 'ginger', pattern: 'tabby', mood: 'curious' },
            },
          ],
    );
  }, [upsertUser, setPets]);

  const signInWithGoogleDemo = useCallback(() => {
    upsertUser(GOOGLE_DEMO_EMAIL, () => ({
      id: createId('usr'),
      fullName: 'Google Demo User',
      email: GOOGLE_DEMO_EMAIL,
      authProvider: 'google-demo',
      createdAt: nowISO(),
    }));
  }, [upsertUser]);

  const signOut = useCallback(() => setSessionUserId(null), [setSessionUserId]);

  const updateProfile = useCallback(
    (changes: Partial<Pick<User, 'fullName' | 'phone' | 'district'>>) => {
      if (!user) return;
      setUsers((all) => all.map((u) => (u.id === user.id ? { ...u, ...changes } : u)));
    },
    [user, setUsers],
  );

  // --- pets -----------------------------------------------------------------

  const savePet = useCallback(
    (input: PetInput, petId?: string): Pet => {
      if (!user) throw new Error('Not signed in');
      const pet: Pet = { ...input, id: petId ?? createId('pet'), ownerId: user.id };
      setPets((all) => (petId ? all.map((p) => (p.id === petId ? pet : p)) : [...all, pet]));
      return pet;
    },
    [user, setPets],
  );

  const deletePet = useCallback(
    (petId: string): Result => {
      const active = reservations.some((r) => r.petId === petId && (r.status === 'requested' || r.status === 'confirmed'));
      if (active) return { ok: false, error: msg('petHasActiveStay') };
      setPets((all) => all.filter((p) => p.id !== petId));
      return { ok: true };
    },
    [reservations, setPets],
  );

  // --- reservations ---------------------------------------------------------

  const addReservation = useCallback((r: Reservation) => setReservations((all) => [...all, r]), [setReservations]);

  const cancelReservation = useCallback(
    (id: string): Result => {
      const r = reservations.find((x) => x.id === id);
      if (!r || r.userId !== user?.id) return { ok: false, error: msg('reservationNotFound') };
      if (!canCancel(r)) return { ok: false, error: msg('cannotCancel') };
      setReservations((all) => all.map((x) => (x.id === id ? { ...x, status: 'cancelled', updatedAt: nowISO() } : x)));
      return { ok: true };
    },
    [reservations, user, setReservations],
  );

  const simulateFacilityResponse = useCallback(
    (id: string, status: 'confirmed' | 'declined') =>
      setReservations((all) => all.map((x) => (x.id === id && x.status === 'requested' ? { ...x, status, updatedAt: nowISO() } : x))),
    [setReservations],
  );

  // --- adoption -------------------------------------------------------------

  const keepUserListings = useCallback(
    (all: AdoptionListing[]) => setUserListings(all.filter((l) => !SEED_LISTING_IDS.has(l.id))),
    [setUserListings],
  );

  const createListing = useCallback(
    (input: adoptionLogic.ListingInput) => {
      if (!user) return notSignedIn;
      const res = adoptionLogic.createListing(listings, { id: createId('lst'), now: nowISO(), user, input });
      if (!res.ok) return res;
      keepUserListings(res.listings);
      return { ok: true as const, listing: res.listing };
    },
    [user, listings, keepUserListings],
  );

  const updateListing = useCallback(
    (id: string, input: adoptionLogic.ListingInput): Result => {
      if (!user) return notSignedIn;
      const res = adoptionLogic.updateListing(listings, id, user.id, input, nowISO());
      if (!res.ok) return res;
      keepUserListings(res.listings);
      return { ok: true };
    },
    [user, listings, keepUserListings],
  );

  const setListingStatus = useCallback(
    (id: string, status: ListingStatus): Result => {
      if (!user) return notSignedIn;
      const res = adoptionLogic.setListingStatus(listings, id, user.id, status, nowISO());
      if (!res.ok) return res;
      keepUserListings(res.listings);
      return { ok: true };
    },
    [user, listings, keepUserListings],
  );

  const removeListing = useCallback(
    (id: string): Result => {
      if (!user) return notSignedIn;
      const res = adoptionLogic.removeListing(listings, id, user.id);
      if (!res.ok) return res;
      keepUserListings(res.listings);
      setSaved((all) => all.filter((s) => !(s.itemType === 'listing' && s.itemId === id)));
      return { ok: true };
    },
    [user, listings, keepUserListings, setSaved],
  );

  const sendInquiry = useCallback(
    (listingId: string, input: adoptionLogic.InquiryInput): Result => {
      if (!user) return notSignedIn;
      const listing = listings.find((l) => l.id === listingId);
      if (!listing) return { ok: false, error: msg('listingNotFound') };
      const blocker = adoptionLogic.inquiryBlocker(listing, user.id, inquiries);
      if (blocker) return { ok: false, error: blocker };
      const errors = adoptionLogic.validateInquiry(input);
      if (Object.keys(errors).length) return { ok: false, error: Object.values(errors)[0]! };
      setInquiries((all) => [
        ...all,
        {
          id: createId('inq'),
          listingId,
          userId: user.id,
          message: input.message.trim(),
          homeType: input.homeType as AdoptionInquiry['homeType'],
          hasOtherPets: input.hasOtherPets,
          preferredContact: input.preferredContact as AdoptionInquiry['preferredContact'],
          status: 'sent',
          createdAt: nowISO(),
        },
      ]);
      return { ok: true };
    },
    [user, listings, inquiries, setInquiries],
  );

  const withdrawInquiry = useCallback(
    (id: string) => setInquiries((all) => all.map((i) => (i.id === id && i.userId === user?.id ? { ...i, status: 'withdrawn' } : i))),
    [user, setInquiries],
  );

  // --- reviews --------------------------------------------------------------

  const keepUserReviews = useCallback((all: Review[]) => setUserReviews(all.filter((r) => !SEED_REVIEW_IDS.has(r.id))), [setUserReviews]);

  const createReview = useCallback(
    (targetType: ReviewTargetType, targetId: string, input: reviewLogic.ReviewInput): Result => {
      if (!user) return notSignedIn;
      const res = reviewLogic.createReview(reviews, {
        id: createId('rev'),
        now: nowISO(),
        userId: user.id,
        authorName: user.fullName,
        targetType,
        targetId,
        input,
      });
      if (!res.ok) return res;
      keepUserReviews(res.reviews);
      return { ok: true };
    },
    [user, reviews, keepUserReviews],
  );

  const updateReview = useCallback(
    (id: string, input: reviewLogic.ReviewInput): Result => {
      if (!user) return notSignedIn;
      const res = reviewLogic.updateReview(reviews, id, user.id, input, nowISO());
      if (!res.ok) return res;
      keepUserReviews(res.reviews);
      return { ok: true };
    },
    [user, reviews, keepUserReviews],
  );

  const deleteReview = useCallback(
    (id: string): Result => {
      if (!user) return notSignedIn;
      const res = reviewLogic.deleteReview(reviews, id, user.id);
      if (!res.ok) return res;
      keepUserReviews(res.reviews);
      return { ok: true };
    },
    [user, reviews, keepUserReviews],
  );

  // --- saved ----------------------------------------------------------------

  const toggleSaved = useCallback(
    (itemType: SavedItemType, itemId: string): boolean => {
      if (!user) return false;
      const res = toggleSavedLogic(saved, { id: createId('sav'), now: nowISO(), userId: user.id, itemType, itemId });
      setSaved(res.saved);
      return res.isNowSaved;
    },
    [user, saved, setSaved],
  );

  const resetDemo = useCallback(() => {
    // Remove all demo data but keep the visitor's language choice.
    const lang = getLanguage();
    clearAllPawStayData();
    writeJSON(LANGUAGE_STORAGE_NAME, lang);
    window.location.assign('/');
  }, []);

  const value: AppStore = {
    user,
    users,
    pets,
    myPets: user ? pets.filter((p) => p.ownerId === user.id) : [],
    reservations,
    myReservations: user ? reservations.filter((r) => r.userId === user.id) : [],
    listings,
    inquiries,
    reviews,
    saved,
    register,
    signIn,
    signInDemo,
    signInWithGoogleDemo,
    signOut,
    updateProfile,
    savePet,
    deletePet,
    addReservation,
    cancelReservation,
    simulateFacilityResponse,
    createListing,
    updateListing,
    setListingStatus,
    removeListing,
    sendInquiry,
    withdrawInquiry,
    createReview,
    updateReview,
    deleteReview,
    toggleSaved,
    resetDemo,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useApp(): AppStore {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useApp must be used inside AppStoreProvider');
  return ctx;
}
