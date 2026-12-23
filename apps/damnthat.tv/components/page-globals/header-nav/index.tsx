'use client';
import React from 'react';
import { NavigationBug, NavigationBugMobile } from './navigation-bug';

export const HeaderNav = () => {
  return (
    <header className="relative z-50 flex justify-center sm:fixed sm:top-4 sm:left-1/2">
      <NavigationBug />
      <NavigationBugMobile />
    </header>
  );
};
