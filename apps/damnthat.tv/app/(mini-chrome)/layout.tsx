import { type PropsWithChildren } from 'react';
import { MiniChrome } from './chrome';

/**
 * Minimal chrome for canvas pages that sit outside the main site header.
 */
export default function Layout(props: PropsWithChildren) {
  return <MiniChrome>{props.children}</MiniChrome>;
}
