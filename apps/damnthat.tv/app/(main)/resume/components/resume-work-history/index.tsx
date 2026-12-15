import { type ReactNode } from 'react';
import { Badge } from '@workspace/ui/components/badge';
import { formatterMonthYear } from 'app/(main)/resume/helpers/format-date';
import { DateRange } from '../date-range';
import { Prose } from '@workspace/ui/components/typography/prose';
import { SectionTitle } from '../SectionTitle';
import Image from 'next/image';
import clsx from 'clsx';
import { AnchorLinkCopy } from '@/components/anchor-link-copy';
import { createSlug } from '@/helpers/create-slug';
import { groupWorkHistory, type WorkHistoryJob } from './useGroupWorkHistory';
import { markersFor, timelineConnects, type DateMarker } from './markers';
import ExpandContent from '../expand-content';

export const RECENT_WORK_HISTORY_ID = 'recent-work-history';

const timelineColumn =
  'ml-2 pl-(--rail) [--date-row:1.75rem] [--rail:1rem] md:[--rail:1.5rem]';

function RoleTitle(props: { id: string; role: string }) {
  return (
    <AnchorLinkCopy id={props.id} className="mb-2">
      <div className="text-muted-foreground text-xl font-medium">
        {props.role}
      </div>
    </AnchorLinkCopy>
  );
}

function DateTick() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute top-1/2 -left-(--rail) h-0.5 w-(--rail) -translate-y-1/2"
    >
      <span className="border-border absolute inset-0 border-t-2 border-dotted" />
      <span className="bg-muted-foreground absolute top-1/2 left-0 block h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full" />
    </span>
  );
}

function TimelineDate(props: {
  marker: DateMarker;
  tick: boolean;
  className?: string;
}) {
  const { source, part } = props.marker;

  return (
    <div
      className={clsx(
        'relative flex h-(--date-row) items-center',
        props.className,
      )}
    >
      {props.tick && <DateTick />}
      <DateRange
        className="mt-0"
        part={part}
        dateFormatter={formatterMonthYear}
        startDate={source.start}
        endDate={source.end || null}
        presentRole={source.present}
      />
    </div>
  );
}

function RoleCopy(props: { item: WorkHistoryJob }) {
  return (
    <>
      <Prose className="mt-3 mb-6 md:mb-8">
        <ExpandContent>{props.item.description}</ExpandContent>
      </Prose>
      {props.item.keywords && props.item.keywords.length > 0 && (
        <ul>
          {props.item.keywords.map((keyword) => (
            <li key={keyword} className="mr-2 mb-2 inline-block">
              <Badge>{keyword}</Badge>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** Drawn between the centers of the first and last date rows. */
function Timeline(props: { connected: boolean; children: ReactNode }) {
  return (
    <div className="relative">
      {props.connected && (
        <span
          aria-hidden
          className="border-border pointer-events-none absolute top-[calc(var(--date-row)/2)] bottom-[calc(var(--date-row)/2)] -left-(--rail) w-0.5 -translate-x-1/2 border-l-2 border-dotted"
        />
      )}
      {props.children}
    </div>
  );
}

function RoleBlock(props: {
  job: WorkHistoryJob;
  jobs: WorkHistoryJob[];
  slug: string;
  showTitle: boolean;
  connected: boolean;
}) {
  const markers = markersFor(props.job, props.jobs);

  return (
    <div
      className={clsx(props.showTitle && 'mt-6')}
      id={props.showTitle ? props.slug : undefined}
      data-website={
        props.showTitle ? props.job.website || undefined : undefined
      }
    >
      {props.showTitle && <RoleTitle id={props.slug} role={props.job.role} />}
      {markers.above && (
        <TimelineDate marker={markers.above} tick={props.connected} />
      )}
      <RoleCopy item={props.job} />
      {markers.below && (
        <TimelineDate
          className="mt-4"
          marker={markers.below}
          tick={props.connected}
        />
      )}
    </div>
  );
}

function CompanyRoles(props: { companySlug: string; jobs: WorkHistoryJob[] }) {
  const newest = props.jobs[0];
  if (!newest) return null;

  const newestSlug = createSlug(`${props.companySlug}-${newest.role}`);
  const connected = timelineConnects(props.jobs);

  return (
    <div className={timelineColumn}>
      <div id={newestSlug} data-website={newest.website || undefined}>
        <RoleTitle id={newestSlug} role={newest.role} />
      </div>
      <Timeline connected={connected}>
        {props.jobs.map((job) => {
          const slug = createSlug(`${props.companySlug}-${job.role}`);

          return (
            <RoleBlock
              key={slug}
              job={job}
              jobs={props.jobs}
              slug={slug}
              showTitle={job !== newest}
              connected={connected}
            />
          );
        })}
      </Timeline>
    </div>
  );
}

export const ResumeWorkHistory = (props: {
  title?: string;
  jobs: WorkHistoryJob[];
}) => {
  const groupedItems = groupWorkHistory(props.jobs);

  return (
    <div id={RECENT_WORK_HISTORY_ID}>
      <SectionTitle text={props.title} />

      {groupedItems.map((group) => {
        const companySlug = createSlug(group.company);
        return (
          <section className="relative mb-16 scroll-mt-20" key={companySlug}>
            <AnchorLinkCopy id={companySlug} className="mb-3">
              <header
                id={companySlug}
                className="flex items-center gap-2 md:gap-4"
                data-website={group.website || undefined}
              >
                {group.logo && (
                  <Image
                    className="h-14 w-14 rounded-md"
                    src={group.logo}
                    width={group.logoWidth ?? 256}
                    height={group.logoHeight ?? 256}
                    alt={group.logoAlt || ''}
                  />
                )}
                <div className="flex items-center">
                  <div className="text-2xl font-semibold md:text-3xl">
                    {group.company}
                  </div>
                </div>
              </header>
            </AnchorLinkCopy>

            <CompanyRoles companySlug={companySlug} jobs={group.jobs} />
          </section>
        );
      })}
    </div>
  );
};
