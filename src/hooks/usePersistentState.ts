import { useEffect, useRef, useState } from 'react';
import { readJSON, writeJSON } from '@/services/storage';

/**
 * useState that is loaded from and saved to LocalStorage under
 * "pawstay:v1:<name>". Writes happen after render, never during it.
 */
export function usePersistentState<T>(name: string, initial: T) {
  const [value, setValue] = useState<T>(() => readJSON(name, initial));
  const first = useRef(true);

  useEffect(() => {
    // Skip the first run so merely opening the app doesn't write defaults.
    if (first.current) {
      first.current = false;
      return;
    }
    writeJSON(name, value);
  }, [name, value]);

  return [value, setValue] as const;
}
