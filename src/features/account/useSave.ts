import type { SavedItemType } from '@/types/models';
import { useApp } from '@/context/AppStore';
import { useToast } from '@/context/ToastContext';
import { useAuthUI } from './AuthDialog';
import { isSaved } from './logic';

/** Saved-state + toggle for one item, asking the user to sign in first if needed. */
export function useSave(itemType: SavedItemType, itemId: string, name: string) {
  const { saved, user, toggleSaved } = useApp();
  const { requireAuth } = useAuthUI();
  const toast = useToast();

  const toggle = () => {
    const run = () => {
      const now = toggleSaved(itemType, itemId);
      toast(now ? `${name} saved` : `${name} removed from saved`, now ? 'success' : 'info');
    };
    if (requireAuth(`Sign in to save ${name}.`, run)) run();
  };

  return { saved: isSaved(saved, user?.id ?? null, itemType, itemId), toggle };
}
