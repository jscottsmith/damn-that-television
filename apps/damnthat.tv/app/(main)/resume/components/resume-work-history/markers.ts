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

/** End above a single role. Each start above grouped roles, with the newest end under the oldest role. */
export function markersFor(
  job: WorkHistoryJob,
  jobs: WorkHistoryJob[],
): RoleMarkers {
  const newest = jobs[0];
  const oldest = jobs[jobs.length - 1];
  if (!newest || !oldest) return {};

  if (jobs.length === 1) {
    return {
      above: hasEnd(job) ? { source: job, part: 'end' } : undefined,
      below: hasStart(job) ? { source: job, part: 'start' } : undefined,
    };
  }

  return {
    above: hasStart(job) ? { source: job, part: 'start' } : undefined,
    below:
      job === oldest && hasEnd(newest)
        ? { source: newest, part: 'end' }
        : undefined,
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
