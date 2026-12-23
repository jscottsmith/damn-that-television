'use client';

import { AnimatePresence, motion } from 'motion/react';
import { Button } from '@workspace/ui/components/button';
import { surfaceVariants } from '@workspace/ui/components/surface';
import { cn } from '@workspace/ui/lib/utils';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { clsx } from 'cn';
import { HomeLink } from './home-link';
import { NavLinks } from './nav-links';
import {
  NAV_MOBILE_MENU_VARIANTS,
  useMenuController,
  useNavScrollVariantsMobileMenu,
} from './hooks';

const NAV_VARIANTS_MOBILE = {
  visible: {
    y: '0',
    scale: 1,
  },
  hidden: {
    y: 'calc(100% + 1rem)',
    scale: 0.8,
  },
};

export function NavigationBugMobile() {
  const menu = useMenuController();
  const { navVariant } = useNavScrollVariantsMobileMenu();

  return (
    <>
      <div
        onClick={() => menu.closeMenu()}
        className={clsx(
          'pointer-events-none sm:hidden',
          'flex items-end justify-center',
          'fixed inset-2 z-50',
        )}
        id="mobile-menu"
      >
        <AnimatePresence>
          {menu.open && (
            <motion.nav
              key="mobile-menu"
              variants={NAV_VARIANTS_MOBILE}
              exit={NAV_VARIANTS_MOBILE.hidden}
              initial={NAV_VARIANTS_MOBILE.hidden}
              animate={NAV_VARIANTS_MOBILE.visible}
              transition={{
                type: 'spring',
                bounce: 0.4,
              }}
              className={cn(
                surfaceVariants({ variant: 'glass' }),
                clsx(
                  'pointer-events-auto relative grid w-full',
                  'rounded-[2.3rem]',
                  'shadow-lg shadow-foreground/5',
                ),
              )}
            >
              <div
                className={clsx(
                  'relative flex w-full flex-col gap-4 self-start p-3 pb-16',
                )}
              >
                <HomeLink className="grow-0 self-center" />
                <div
                  className={clsx(
                    'relative flex w-auto flex-col items-center gap-2',
                  )}
                >
                  <NavLinks
                    buttonClassName="w-full justify-center justify-items-center text-center"
                    buttonSize="md"
                    linkClassName="w-full max-w-xs self-center"
                  />
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
      <motion.div
        className="pointer-events-none fixed inset-x-0 bottom-3 z-50 flex justify-center p-1 sm:hidden"
        variants={NAV_MOBILE_MENU_VARIANTS}
        animate={menu.open ? NAV_MOBILE_MENU_VARIANTS.visible : navVariant}
        initial={NAV_MOBILE_MENU_VARIANTS.visible}
      >
        <Button
          className="pointer-events-auto"
          variant="primary"
          presentation="icon"
          size="md"
          onClick={menu.toggleOpen}
        >
          {menu.open ? <XMarkIcon /> : <Bars3Icon />}
        </Button>
      </motion.div>
    </>
  );
}
