import { type PropsWithChildren } from 'react';
import { SiteWrapper } from '@/components/site-wrapper';

export function CardPageLayout(props: PropsWithChildren) {
  return (
    <div className="text-foreground flex min-h-screen justify-center">
      <SiteWrapper className="w-full max-w-screen-2xl px-0">
        {props.children}
      </SiteWrapper>
    </div>
  );
}
