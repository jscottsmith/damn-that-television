type GradientPlaceholderProps = {
  id: string;
  from: string;
  to: string;
  label: string;
};

function GradientPlaceholder({
  id,
  from,
  to,
  label,
}: GradientPlaceholderProps) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 16 9"
      preserveAspectRatio="none"
      className="block aspect-video h-auto w-full"
    >
      <title>{label}</title>
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="16" height="9" fill={`url(#${id})`} />
    </svg>
  );
}

export { GradientPlaceholder };
export type { GradientPlaceholderProps };
