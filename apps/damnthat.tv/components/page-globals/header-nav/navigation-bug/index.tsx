import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { Button } from '@workspace/ui/components/button';
import { EyeMan } from '@workspace/ui/components/eye-button';
import { ScrollArea, ScrollBar } from '@workspace/ui/components/scroll-area';
import { surfaceVariants } from '@workspace/ui/components/surface';
import { cn } from '@workspace/ui/lib/utils';
import { SurfaceInteractive } from '@/components/surface-interactive';
import { NAVIGATION_LINKS } from '@/constants/app';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { ROUTE_HOME } from '@/constants/routes.constants';
import {
  NAV_MOBILE_MENU_VARIANTS,
  NAV_VARIANTS,
  useMenuController,
  useNavScrollVariantsDesktop,
  useNavScrollVariantsMobileMenu,
} from '../hooks';
import { clsx } from 'cn';

export function NavigationBug() {
  const { navVariant } = useNavScrollVariantsDesktop();

  return (
    <>
      <ScrollArea className={clsx('w-full sm:hidden', 'py-2')} id="mobile-nav">
        <nav
          className={clsx('flex w-max flex-nowrap items-center gap-1', 'px-2')}
        >
          {/* <HomeLink className="sticky left-2 z-10 shrink-0" /> */}
          <HomeEyeButton className="sticky left-2 z-10 shrink-0 rounded-sm" />
          {NAVIGATION_LINKS.map((link) => (
            <Link href={link.href} key={link.href} className="shrink-0">
              <Button>{link.label}</Button>
            </Link>
          ))}
        </nav>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
      <div
        className={clsx(
          'hidden sm:flex',
          'pointer-events-none',
          'items-start justify-center',
          'fixed inset-2',
        )}
        id="desktop-menu"
      >
        <motion.nav
          variants={NAV_VARIANTS}
          animate={navVariant}
          initial={NAV_VARIANTS.visible}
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
      </div>
    </>
  );
}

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
          'fixed inset-2',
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
                  {NAVIGATION_LINKS.map((link) => (
                    <Link
                      className="w-full max-w-xs self-center"
                      href={link.href}
                      key={link.href}
                    >
                      <Button
                        size="md"
                        className="w-full justify-center justify-items-center text-center"
                      >
                        {link.label}
                      </Button>
                    </Link>
                  ))}
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
      <motion.div
        className="fixed bottom-0 flex justify-center self-end p-1 sm:hidden"
        variants={NAV_MOBILE_MENU_VARIANTS}
        animate={menu.open ? NAV_MOBILE_MENU_VARIANTS.visible : navVariant}
        initial={NAV_MOBILE_MENU_VARIANTS.visible}
      >
        <Button presentation="icon" size="md" onClick={menu.toggleOpen}>
          {menu.open ? <XMarkIcon /> : <Bars3Icon />}
        </Button>
      </motion.div>
    </>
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
        {NAVIGATION_LINKS.map((link) => (
          <Link href={link.href} key={link.href}>
            <Button>{link.label}</Button>
          </Link>
        ))}
      </div>
    </div>
  );
}

function HomeLink(props: { className?: string }) {
  return (
    <SurfaceInteractive asChild>
      <Link
        href={ROUTE_HOME}
        className={clsx(
          'group/eye-man flex h-16 w-16 items-center justify-center rounded-full p-3.5',
          'text-deep hover:text-club dark:text-miami transition-colors duration-150',
          props.className,
        )}
      >
        <span className="sr-only">Go Home</span>
        <div className="w-full">
          <EyeMan />
        </div>
      </Link>
    </SurfaceInteractive>
  );
}

function HomeEyeButton(props: { className?: string }) {
  return (
    <Link
      href={ROUTE_HOME}
      className={cn(
        'group/eye-man inline-flex h-16 w-16 items-center justify-center px-2.5',
        'bg-secondary text-secondary-foreground shadow-primary',
        'transition-all duration-200',
        'hover:bg-cream dark:hover:bg-club',
        'hover:shadow-hard-sm hover:-translate-x-1 hover:-translate-y-1',
        'focus:shadow-hard-sm focus:-translate-x-1 focus:-translate-y-1',
        'active:duration-100 hover:active:translate-x-0 hover:active:translate-y-0 hover:active:shadow-none',
        props.className,
      )}
    >
      <span className="sr-only">Go Home</span>
      <EyeMan />
    </Link>
  );
}
