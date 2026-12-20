import { useMediaQuery } from 'usehooks-ts';

function useIsTouch() {
  // Keep the first client render aligned with SSR. usehooks-ts otherwise
  // reads matchMedia immediately, which differs on touch devices.
  return useMediaQuery('(hover: none)', {
    initializeWithValue: false,
  });
}

export function useIsNotTouch() {
  return !useIsTouch();
}
