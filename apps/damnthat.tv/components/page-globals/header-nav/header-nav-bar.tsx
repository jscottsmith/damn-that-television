'use client';

import { ScrollArea, ScrollBar } from '@workspace/ui/components/scroll-area';
import { clsx } from 'cn';
import { HomeEyeButton } from './home-eye-button';
import { NavLinks } from './nav-links';

const HEADER_NAV_ID = 'header-nav';

export function HeaderNavBar() {
  return (
    <ScrollArea
      className={clsx(
        'w-full bg-background',
        '[&_[data-slot=scroll-area-content]]:min-w-full',
      )}
      id={HEADER_NAV_ID}
    >
      <nav
        className={clsx(
          'flex w-max min-w-full flex-nowrap items-center justify-center gap-1',
          'px-2 py-2',
        )}
      >
        <HomeEyeButton className="sticky left-2 z-10 shrink-0 rounded-sm" />
        <NavLinks linkClassName="shrink-0" />
      </nav>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
