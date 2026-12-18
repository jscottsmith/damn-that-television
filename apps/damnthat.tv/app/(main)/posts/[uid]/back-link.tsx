'use client';

import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { buttonVariants } from '@workspace/ui/components/button';
import { cn } from '@workspace/ui/lib/utils';
import { useMotionValueEvent, useScroll } from 'motion/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimateSize } from '@/components/animations/animate-size';

const SCROLL_THRESHOLD = 128;

export function PostBackLink() {
  const { scrollY } = useScroll();
  const [collapsed, setCollapsed] = useState(false);

  useMotionValueEvent(scrollY, 'change', (y) => {
    setCollapsed((current) => {
      if (y >= SCROLL_THRESHOLD) return true;
      if (y <= SCROLL_THRESHOLD - 16) return false;
      return current;
    });
  });

  useEffect(() => {
    setCollapsed(scrollY.get() >= SCROLL_THRESHOLD);
  }, [scrollY]);

  return (
    <Link
      href="/posts"
      data-collapsed={collapsed}
      className={cn(
        buttonVariants({ variant: 'floating' }),
        '-ml-2 h-10 gap-0 overflow-hidden p-0',
      )}
    >
      <span className="inline-flex size-10 shrink-0 items-center justify-center">
        <ArrowLeftIcon />
      </span>
      <AnimateSize
        axis="width"
        collapsed={collapsed}
        className="min-w-0 flex-none overflow-hidden"
      >
        <span className="block w-max pr-4 whitespace-nowrap">Back</span>
      </AnimateSize>
    </Link>
  );
}
