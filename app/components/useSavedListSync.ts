import { useEffect } from "react";

// Refresh on cross-tab changes and when a previous document returns from the back/forward cache.
export function useSavedListSync(key: string, reload: () => void) {
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === key || event.key === null) reload();
    };
    const restore = (event: PageTransitionEvent) => { if (event.persisted) reload(); };
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", restore);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", restore);
    };
  }, [key, reload]);
}
