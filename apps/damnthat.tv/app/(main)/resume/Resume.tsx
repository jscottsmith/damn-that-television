import type { ReactNode } from 'react';
import { ResumeHeader } from './components/resume-header';
import { Card } from '@/components/card';
import { surfaceVariants } from '@workspace/ui/components/surface';
import { cn } from '@workspace/ui/lib/utils';
import type { ResumeLinkGroup } from '../../../lib/content/types';

export const Resume = (props: {
  name: string;
  jobTitle: string;
  company: string;
  location: string;
  links: ResumeLinkGroup[];
  children: ReactNode;
}) => {
  return (
    <article>
      <Card
        className={cn(
          surfaceVariants({ variant: 'card' }),
          'mx-auto max-w-screen-lg p-3 md:flex md:gap-4 md:p-4 lg:gap-6 lg:p-6 xl:p-8 2xl:p-12',
        )}
      >
        <ResumeHeader
          name={props.name}
          jobTitle={props.jobTitle}
          company={props.company}
          location={props.location}
          links={props.links}
          className="md:sticky md:top-8 md:w-1/3 md:self-start"
        />
        <div className="md:w-2/3">{props.children}</div>
      </Card>
    </article>
  );
};
