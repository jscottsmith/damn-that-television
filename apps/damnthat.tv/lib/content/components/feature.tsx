import { Children, isValidElement, type ReactNode } from 'react';
import { SectionSpacing } from '@/components/section-spacing';
import { Prose } from '@workspace/ui/components/typography/prose';
import { Swimlane } from '@workspace/ui/components/swimlane';
import { unwrapProseChildren } from './prose-blocks';

export function FeatureDescription({ children }: { children?: ReactNode }) {
  return (
    <div data-slot="feature-description" className="mt-2">
      <Prose className="prose-sm max-w-none">
        {unwrapProseChildren(children)}
      </Prose>
    </div>
  );
}

export function Feature({ children }: { children?: ReactNode }) {
  const items = Children.toArray(children);
  const description = items.filter(isFeatureDescription);
  const [lead, ...aside] = items.filter((item) => !isFeatureDescription(item));

  if (!lead) {
    return null;
  }

  return (
    <SectionSpacing asChild>
      <section
        data-content-block="feature"
        className="grid items-start gap-x-6 gap-y-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,1fr)] [&_[data-slot=inline-player]]:my-0 lg:[&_[data-slot=inline-player]]:my-0 xl:[&_[data-slot=inline-player]]:my-0 2xl:[&_[data-slot=inline-player]]:my-0"
      >
        <div className="lg:sticky lg:top-24 lg:z-10 lg:self-start">
          {lead}
          {description}
        </div>
        {aside.length > 0 ? (
          <>
            <Swimlane className="lg:hidden [&_[aria-roledescription=slide]]:max-w-none [&_[aria-roledescription=slide]]:[flex:0_0_50%]">
              {aside}
            </Swimlane>
            <ul className="hidden gap-6 lg:grid">
              {aside.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </>
        ) : null}
      </section>
    </SectionSpacing>
  );
}

function isFeatureDescription(child: ReactNode) {
  return isValidElement(child) && child.type === FeatureDescription;
}
