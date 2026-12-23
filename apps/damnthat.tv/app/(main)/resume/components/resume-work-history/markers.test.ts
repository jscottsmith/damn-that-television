import { markersFor, timelineConnects } from './markers';
import type { WorkHistoryJob } from './useGroupWorkHistory';

function job(
  partial: Partial<WorkHistoryJob> & Pick<WorkHistoryJob, 'role'>,
): WorkHistoryJob {
  return { company: 'Nike Virtual Studios', ...partial };
}

describe('markersFor', () => {
  test('a single role puts the end above the copy and the start below it', () => {
    const role = job({
      role: 'Staff Software Engineer',
      start: '2025-11-02',
      present: true,
    });

    expect(markersFor(role, [role])).toEqual({
      above: { source: role, part: 'end' },
      below: { source: role, part: 'start' },
    });
    expect(timelineConnects([role])).toBe(true);
  });

  test('several roles show the newest end first, then each start from newest to oldest', () => {
    const manager = job({
      role: 'Engineering Manager',
      start: '2024-04-01',
      end: '2025-11-15',
    });
    const senior = job({
      role: 'Senior Full Stack Engineer',
      start: '2022-08-15',
      end: '2024-03-30',
    });
    const jobs = [manager, senior];

    expect(markersFor(manager, jobs)).toEqual({
      above: { source: manager, part: 'end' },
      below: { source: manager, part: 'start' },
    });
    expect(markersFor(senior, jobs)).toEqual({
      above: undefined,
      below: { source: senior, part: 'start' },
    });
    expect(timelineConnects(jobs)).toBe(true);
  });

  test('a role with only one date does not draw a line', () => {
    const role = job({ role: 'Designer', start: '2012-11-01' });

    expect(markersFor(role, [role])).toEqual({
      above: undefined,
      below: { source: role, part: 'start' },
    });
    expect(timelineConnects([role])).toBe(false);
  });
});
