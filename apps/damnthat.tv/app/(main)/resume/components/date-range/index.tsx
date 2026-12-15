import { Badge } from '@workspace/ui/components/badge';
import { cn } from '@workspace/ui/lib/utils';
import { formatterYear, parseResumeDate } from '../../helpers/format-date';

type Props = {
  startDate?: string | null;
  endDate?: string | null;
  presentRole?: boolean;
  /** `start` or `end` renders one side of the range. Omit for the full range. */
  part?: 'start' | 'end';
  className?: string;
  dateFormatter: {
    format: (date: Date) => ReturnType<typeof formatterYear.format>;
  };
};

export const DateRange = (props: Props) => {
  const format = (value: string) =>
    props.dateFormatter.format(parseResumeDate(value));

  if (props.part === 'start') {
    if (!props.startDate) return null;

    return (
      <Badge className={cn('mt-1', props.className)} variant="primary">
        <span>{format(props.startDate)}</span>
      </Badge>
    );
  }

  if (props.part === 'end') {
    const label = props.presentRole
      ? 'Present'
      : props.endDate
        ? format(props.endDate)
        : null;

    if (!label) return null;

    return (
      <Badge className={cn('mt-1', props.className)} variant="primary">
        <span>{label}</span>
      </Badge>
    );
  }

  return (
    <Badge className={cn('mt-1', props.className)} variant="primary">
      {props.startDate && (
        <span>
          {format(props.startDate)}
          {(!!props.endDate || !!props.presentRole) && ' – '}
        </span>
      )}
      {props.endDate && <span>{format(props.endDate)}</span>}
      {props.presentRole && <span>Present</span>}
    </Badge>
  );
};
