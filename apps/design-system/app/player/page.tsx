import type { ReactNode } from 'react';
import { AppContent, AppHeader, AppPage } from '@/components/app-chrome';
import { CardPadding } from '@/components/card';
import { Surface } from '@workspace/ui/components/surface';
import { InlinePlayer } from '@workspace/ui/components/inline-player';
import { Title } from '@workspace/ui/components/typography/title';

const sampleSrc =
  'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';

function DemoSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="py-8">
      <Title as="h2" className="mb-8">
        {title}
      </Title>
      <Surface variant="card" className="max-w-5xl">
        <CardPadding>{children}</CardPadding>
      </Surface>
    </section>
  );
}

export default function PlayerPage() {
  return (
    <AppPage>
      <AppHeader>
        <h1>Player</h1>
      </AppHeader>
      <AppContent>
        <DemoSection title="Inline player">
          <InlinePlayer src={sampleSrc} />
        </DemoSection>
        <DemoSection title="Without timeline">
          <InlinePlayer src={sampleSrc} controls={{ timeline: false }} />
        </DemoSection>
      </AppContent>
    </AppPage>
  );
}
