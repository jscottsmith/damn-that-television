import { type PropsWithChildren } from 'react';
import { HomeEyeButton } from '@/components/page-globals/header-nav';

export function MiniChrome(props: PropsWithChildren) {
  return (
    <>
      <div className="fixed top-0 left-0 z-50 m-4">
        <HomeEyeButton className="rounded-sm" />
      </div>
      {props.children}
    </>
  );
}
