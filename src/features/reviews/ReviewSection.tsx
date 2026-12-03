import { useMemo, useState, type FormEvent } from 'react';
import { Pencil, Trash } from 'lucide-react';
import type { Review, ReviewTargetType } from '@/types/models';
import { useApp } from '@/context/AppStore';
import { useToast } from '@/context/ToastContext';
import { useAuthUI } from '@/features/account/AuthDialog';
import { Dialog } from '@/components/ui/Dialog';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { TextArea, TextField } from '@/components/ui/fields';
import { RatingInput, RatingPaws } from '@/components/ui/Rating';
import { EmptyState } from '@/components/ui/misc';
import { CatInBox } from '@/components/illustrations/scenes';
import { formatDateTime } from '@/utils/dates';
import { findUserReview, hasErrors, ratingSummary, validateReview, type ReviewErrors } from './logic';
import { useI18n, type Message } from '@/i18n';

/** PawStay community reviews for a facility or clinic, with create / edit / delete. */
export function ReviewSection({ targetType, targetId, placeName }: { targetType: ReviewTargetType; targetId: string; placeName: string }) {
  const { reviews, user, deleteReview } = useApp();
  const { requireAuth } = useAuthUI();
  const toast = useToast();
  const { t, tm } = useI18n();
  const [editing, setEditing] = useState<Review | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Review | null>(null);
  const [sort, setSort] = useState<'newest' | 'highest' | 'lowest'>('newest');

  const list = useMemo(() => {
    const items = reviews.filter((r) => r.targetType === targetType && r.targetId === targetId);
    const sorters = {
      newest: (a: Review, b: Review) => b.createdAt.localeCompare(a.createdAt),
      highest: (a: Review, b: Review) => b.rating - a.rating,
      lowest: (a: Review, b: Review) => a.rating - b.rating,
    };
    return items.sort(sorters[sort]);
  }, [reviews, targetType, targetId, sort]);

  const summary = ratingSummary(reviews, targetType, targetId);
  const mine = user ? findUserReview(reviews, user.id, targetType, targetId) : undefined;

  const startWrite = () => {
    const open = () => setEditing('new');
    if (requireAuth(t('common.reviews.signInReason', { place: placeName }), open)) open();
  };

  return (
    <section aria-labelledby="reviews-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="reviews-title" className="text-3xl">
            {t('common.reviews.title')}
          </h2>
          <RatingPaws value={summary.average} count={summary.count} size={20} className="mt-2" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {list.length > 1 && (
            <label className="text-sm font-bold">
              {t('common.reviews.sort')}{' '}
              <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="field !min-h-9 !w-auto !py-1 text-sm">
                <option value="newest">{t('common.reviews.newest')}</option>
                <option value="highest">{t('common.reviews.highest')}</option>
                <option value="lowest">{t('common.reviews.lowest')}</option>
              </select>
            </label>
          )}
          {mine ? (
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(mine)}>
              <Pencil size={16} aria-hidden /> {t('common.reviews.edit')}
            </button>
          ) : (
            <button type="button" className="btn btn-ink" onClick={startWrite}>
              {t('common.reviews.write')}
            </button>
          )}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="mt-6">
          <EmptyState art={<CatInBox coat="smoke" />} title={t('common.reviews.emptyTitle')}>
            {t('common.reviews.emptyBody', { place: placeName })}
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {list.map((r) => {
            const own = r.userId === user?.id;
            return (
              <li key={r.id} className={`rounded-3xl p-5 ${own ? 'border-2 border-coral-500 bg-cream' : 'bg-blush-50'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <RatingPaws value={r.rating} />
                    <h3 dir="auto" className="mt-2 text-lg">{r.title}</h3>
                  </div>
                  {own && (
                    <div className="flex gap-1">
                      <button type="button" className="rounded-full p-2 hover:bg-blush-100" aria-label={t('common.reviews.edit')} onClick={() => setEditing(r)}>
                        <Pencil size={16} aria-hidden />
                      </button>
                      <button type="button" className="rounded-full p-2 text-danger-700 hover:bg-blush-100" aria-label={t('common.reviews.delete')} onClick={() => setDeleting(r)}>
                        <Trash size={16} aria-hidden />
                      </button>
                    </div>
                  )}
                </div>
                <p dir="auto" className="mt-1 text-ink-800">{r.body}</p>
                <p className="mt-3 text-sm text-ink-700">
                  {t('common.reviews.byline', { author: own ? t('common.reviews.you') : r.authorName, date: formatDateTime(r.createdAt) })}
                  {r.updatedAt !== r.createdAt && t('common.reviews.edited')}
                </p>
              </li>
            );
          })}
        </ul>
      )}

      <Dialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? t('common.reviews.dialogNew', { place: placeName }) : t('common.reviews.edit')}
        description={t('common.reviews.dialogDesc')}
      >
        {editing !== null && (
          <ReviewForm
            existing={editing === 'new' ? undefined : editing}
            targetType={targetType}
            targetId={targetId}
            onDone={() => setEditing(null)}
          />
        )}
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          const res = deleteReview(deleting.id);
          toast(res.ok ? t('common.reviews.toastDeleted') : tm(res.error), res.ok ? 'info' : 'error');
        }}
        title={t('common.reviews.deleteTitle')}
        confirmLabel={t('common.reviews.deleteConfirm')}
        destructive
      >
        {t('common.reviews.deleteBody', { place: placeName })}
      </ConfirmDialog>
    </section>
  );
}

export function ReviewForm({
  existing,
  targetType,
  targetId,
  onDone,
}: {
  existing?: Review;
  targetType: ReviewTargetType;
  targetId: string;
  onDone: () => void;
}) {
  const { createReview, updateReview } = useApp();
  const toast = useToast();
  const { t, tm } = useI18n();
  const [rating, setRating] = useState<number>(existing?.rating ?? 0);
  const [title, setTitle] = useState(existing?.title ?? '');
  const [body, setBody] = useState(existing?.body ?? '');
  const [errors, setErrors] = useState<ReviewErrors & { form?: Message }>({});
  const err = (k: keyof ReviewErrors) => (errors[k] ? tm(errors[k]) : undefined);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const input = { rating, title, body };
    const errs = validateReview(input);
    setErrors(errs);
    if (hasErrors(errs)) return;
    const res = existing ? updateReview(existing.id, input) : createReview(targetType, targetId, input);
    if (!res.ok) return setErrors({ form: res.error });
    toast(existing ? t('common.reviews.toastUpdated') : t('common.reviews.toastPosted'));
    onDone();
  };

  return (
    <form noValidate onSubmit={submit} className="space-y-4">
      <RatingInput value={rating} onChange={setRating} error={err('rating')} />
      <TextField label={t('common.reviews.titleLabel')} value={title} onChange={(e) => setTitle(e.target.value)} error={err('title')} maxLength={80} placeholder={t('common.reviews.titlePlaceholder')} />
      <TextArea label={t('common.reviews.bodyLabel')} value={body} onChange={(e) => setBody(e.target.value)} error={err('body')} maxLength={1000} hint={t('common.reviews.bodyHint', { count: body.trim().length })} />
      {errors.form && (
        <p role="alert" className="text-sm font-semibold text-danger-700">
          {tm(errors.form)}
        </p>
      )}
      <div className="flex justify-end gap-3">
        <button type="button" className="btn btn-ghost" onClick={onDone}>
          {t('common.cancel')}
        </button>
        <button type="submit" className="btn btn-ink">
          {existing ? t('common.saveChanges') : t('common.reviews.post')}
        </button>
      </div>
    </form>
  );
}
