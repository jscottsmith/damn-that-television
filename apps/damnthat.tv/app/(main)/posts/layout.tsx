import { SiteWrapper } from '@/components/site-wrapper';
import { Surface } from '@workspace/ui/components/surface';
import { type PropsWithChildren } from 'react';

export default function Layout(props: PropsWithChildren) {
  return (
    <Surface
      variant="default"
      className="flex min-h-screen items-center justify-center pb-24 sm:py-40"
    >
      <SiteWrapper className="w-full max-w-screen-2xl px-0">
        {props.children}
      </SiteWrapper>
    </Surface>
  );
}
