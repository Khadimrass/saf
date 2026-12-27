import { useSyncExternalStore } from "react";

export const media = (q: string) => typeof matchMedia === "function" && matchMedia(q).matches;
export function useMedia(q: string): boolean {
  return useSyncExternalStore(
    (f) => {
      const m = matchMedia(q);
      m.addEventListener("change", f);
      return () => m.removeEventListener("change", f);
    },
    () => media(q),
  );
}
export const TELEPHONE = "(max-width: 899px)";
