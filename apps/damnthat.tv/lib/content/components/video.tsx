import { InlinePlayer } from '@workspace/ui/components/inline-player';

export function Video({ src, label }: { src: string; label: string }) {
  if (!src) {
    return null;
  }

  return <InlinePlayer src={src} label={label} className="aspect-video" />;
}
