import type { Review } from '@/types/models';

/** FICTIONAL PawStay community reviews (not real customers). */
type SeedReview = Omit<Review, 'id' | 'createdAt' | 'updatedAt'> & { date: string };

const seed: SeedReview[] = [
  { targetType: 'facility', targetId: 'fac-whisker-lantern', userId: 'community-noura', authorName: 'Noura', rating: 5, title: 'Perfect for my shy cat', body: 'Luna usually hides for days but came home relaxed. The quiet hours really help.', date: '2026-10-12' },
  { targetType: 'facility', targetId: 'fac-whisker-lantern', userId: 'community-omar', authorName: 'Omar', rating: 4, title: 'Calm and clean', body: 'Very clean condos. Would love longer check-in hours on weekends.', date: '2026-09-28' },
  { targetType: 'facility', targetId: 'fac-majlis-meow', userId: 'community-huda', authorName: 'Huda', rating: 5, title: 'My social butterfly loved it', body: 'Ramad made three new friends. The temperament check before joining the group was reassuring.', date: '2026-10-20' },
  { targetType: 'facility', targetId: 'fac-majlis-meow', userId: 'community-faisal', authorName: 'Faisal', rating: 3, title: 'Not for grumpy cats', body: 'Lovely place but group living did not suit my cat. Staff were honest about it during the assessment.', date: '2026-09-15' },
  { targetType: 'facility', targetId: 'fac-corniche-suites', userId: 'community-faisal', authorName: 'Faisal', rating: 5, title: 'Worth the price', body: 'Private room, daily video and they handled her special diet perfectly.', date: '2026-10-02' },
  { targetType: 'facility', targetId: 'fac-obhur-paws', userId: 'community-omar', authorName: 'Omar', rating: 4, title: 'Great for multi-pet homes', body: 'Our dog and cat stayed in separate wings and both came back happy.', date: '2026-10-25' },
  { targetType: 'facility', targetId: 'fac-sandcastle-lodge', userId: 'community-huda', authorName: 'Huda', rating: 4, title: 'Simple and affordable', body: 'No frills, but spotless. Bringing our own food kept tummy troubles away.', date: '2026-08-30' },
  { targetType: 'facility', targetId: 'fac-tail-palm', userId: 'community-noura', authorName: 'Noura', rating: 5, title: 'Amazing with seniors', body: 'They managed insulin twice a day for our 14-year-old cat without a single issue.', date: '2026-10-08' },
  { targetType: 'facility', targetId: 'fac-purrch-boutique', userId: 'community-omar', authorName: 'Omar', rating: 4, title: 'Tired happy kitten', body: 'Kohl came back exhausted from all the play sessions. In a good way.', date: '2026-11-03' },
  { targetType: 'facility', targetId: 'fac-andalus-den', userId: 'community-faisal', authorName: 'Faisal', rating: 5, title: 'Like staying with family', body: 'The meet-and-greet felt like visiting relatives. Very warm people.', date: '2026-10-30' },
  { targetType: 'clinic', targetId: 'vet-hamra-companion', userId: 'community-noura', authorName: 'Noura', rating: 5, title: 'Cat-friendly waiting room', body: 'No dogs barking next to the carrier. My cat was much calmer.', date: '2026-10-14' },
  { targetType: 'clinic', targetId: 'vet-red-sea-24', userId: 'community-omar', authorName: 'Omar', rating: 4, title: 'Fast at night', body: 'Seen quickly after midnight. Clear explanation of costs before treatment.', date: '2026-09-22' },
  { targetType: 'clinic', targetId: 'vet-feline-first', userId: 'community-huda', authorName: 'Huda', rating: 5, title: 'Best cat vet', body: 'Gentle handling and they really understand cats.', date: '2026-11-01' },
  { targetType: 'clinic', targetId: 'vet-basateen-surgical', userId: 'community-faisal', authorName: 'Faisal', rating: 4, title: 'Professional surgery team', body: 'Dental surgery went well; follow-up call the next day.', date: '2026-08-19' },
];

export const SEED_REVIEWS: Review[] = seed.map(({ date, ...r }, i) => ({
  ...r,
  id: `rev-seed-${i + 1}`,
  createdAt: `${date}T10:00:00.000Z`,
  updatedAt: `${date}T10:00:00.000Z`,
}));
