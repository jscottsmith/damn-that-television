import type { WorkHistoryJob } from './useGroupWorkHistory';

export type DateMarker = {
  source: WorkHistoryJob;
  part: 'start' | 'end';
};

export type RoleMarkers = {
  above?: DateMarker;
  below?: DateMarker;
};

function hasStart(job: WorkHistoryJob) {
  return Boolean(job.start);
}

function hasEnd(job: WorkHistoryJob) {
  return Boolean(job.present || job.end);
}

/** Newest end under the title, then each start below its role, oldest last. */
export function markersFor(
  job: WorkHistoryJob,
  jobs: WorkHistoryJob[],
): RoleMarkers {
  const newest = jobs[0];
  if (!newest) return {};

  return {
    above:
      job === newest && hasEnd(job) ? { source: job, part: 'end' } : undefined,
    below: hasStart(job) ? { source: job, part: 'start' } : undefined,
  };
}

export function timelineConnects(jobs: WorkHistoryJob[]) {
  const newest = jobs[0];
  const oldest = jobs[jobs.length - 1];
  if (!newest || !oldest) return false;

  return Boolean(
    markersFor(newest, jobs).above && markersFor(oldest, jobs).below,
  );
}
