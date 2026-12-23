'use client';

import { AnimatePresence, motion } from 'motion/react';
import { surfaceVariants } from '@workspace/ui/components/surface';
import { cn } from '@workspace/ui/lib/utils';
import { clsx } from 'cn';
import { HomeLink } from './home-link';
import { NavLinks } from './nav-links';
import {
  NAV_VARIANTS,
  useNavScrollVariantsDesktop,
  useNavigationBugActive,
} from './hooks';

export function NavigationBug() {
  const bugActive = useNavigationBugActive();
  const { navVariant } = useNavScrollVariantsDesktop(bugActive);

  return (
    <div
      className={clsx(
        'hidden sm:flex',
        'pointer-events-none',
        'items-start justify-center',
        'fixed inset-2 z-50',
      )}
      id="navigation-bug"
    >
      <AnimatePresence>
        {bugActive && (
          <motion.nav
            key="navigation-bug"
            variants={NAV_VARIANTS}
            animate={navVariant}
            initial={NAV_VARIANTS.hidden}
            exit={NAV_VARIANTS.hidden}
            transition={{
              type: 'spring',
              bounce: 0.25,
            }}
            className={cn(
              surfaceVariants({ variant: 'glass' }),
              clsx(
                'pointer-events-auto relative grid',
                'rounded-[2.3rem]',
                'shadow-lg shadow-foreground/5',
              ),
            )}
          >
            <NavigationBugContents />
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavigationBugContents() {
  return (
    <div
      className={clsx(
        'relative flex w-full flex-wrap items-center gap-1 self-start p-1 pr-2.5',
      )}
    >
      <HomeLink />
      <div
        className={clsx('relative flex w-auto flex-wrap items-center gap-1')}
      >
        <NavLinks />
      </div>
    </div>
  );
}
