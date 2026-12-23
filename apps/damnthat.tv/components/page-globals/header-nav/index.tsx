'use client';

import { HeaderNavBar } from './header-nav-bar';
import { NavigationBug } from './navigation-bug';
import { NavigationBugMobile } from './navigation-bug-mobile';

export { HomeEyeButton } from './home-eye-button';

export function HeaderNav() {
  return (
    <>
      <header className="sticky top-0 z-0 flex w-full justify-center">
        <HeaderNavBar />
      </header>
      <NavigationBug />
      <NavigationBugMobile />
    </>
  );
}
