import type { ReactNode } from 'react';
import { AppContent, AppHeader, AppPage } from '@/components/app-chrome';
import { CardPadding } from '@/components/card';
import {
  Figure,
  FigureCaption,
  FigureMedia,
} from '@workspace/ui/components/figure';
import { Surface } from '@workspace/ui/components/surface';
import { Title } from '@workspace/ui/components/typography/title';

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

export default function FigurePage() {
  return (
    <AppPage>
      <AppHeader>
        <h1>Figure</h1>
      </AppHeader>
      <AppContent>
        <DemoSection title="Image and caption">
          <Figure className="max-w-xs">
            <FigureMedia className="bg-muted aspect-square" />
            <FigureCaption>
              Captions sit in from each side by the corner radius.
            </FigureCaption>
          </Figure>
        </DemoSection>
      </AppContent>
    </AppPage>
  );
}
