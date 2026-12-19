import { useMediaQuery } from 'usehooks-ts';

function useIsTouch() {
  return useMediaQuery('(hover: none)');
}

export function useIsNotTouch() {
  return !useIsTouch();
}
