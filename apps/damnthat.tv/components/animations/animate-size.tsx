import { motion } from 'motion/react';
import { type PropsWithChildren, type ReactNode } from 'react';

type SizeAxis = 'height' | 'width';

const heightClosed = {
  height: 0,
  transition: {
    type: 'spring' as const,
    damping: 18,
    stiffness: 100,
  },
};
const heightOpen = {
  height: 'auto',
  transition: {
    type: 'spring' as const,
    damping: 15,
    stiffness: 100,
  },
};
const widthClosed = {
  width: 0,
  transition: {
    type: 'spring' as const,
    bounce: 0,
    visualDuration: 0.35,
  },
};
const widthOpen = {
  width: 'auto',
  transition: {
    type: 'spring' as const,
    bounce: 0,
    visualDuration: 0.35,
  },
};

function sizeState(axis: SizeAxis, collapsed: boolean) {
  if (axis === 'width') return collapsed ? widthClosed : widthOpen;
  return collapsed ? heightClosed : heightOpen;
}

export function AnimateSize({
  axis,
  collapsed,
  className,
  children,
}: {
  axis: SizeAxis;
  /** When set, the size follows this flag. When omitted, the size enters and exits with presence. */
  collapsed?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const open = sizeState(axis, false);
  const closed = sizeState(axis, true);

  return (
    <motion.div
      className={className}
      initial={collapsed === undefined ? closed : false}
      animate={collapsed ? closed : open}
      exit={closed}
    >
      {children}
    </motion.div>
  );
}

const flipHidden = { rotateX: -90, opacity: 0 };
const flipVisible = { rotateX: 0, opacity: 1 };

export function AnimateFlipDown(props: PropsWithChildren<{ key: string }>) {
  return (
    <div style={{ perspective: '700px' }}>
      <motion.div
        className="origin-top"
        transition={{
          type: 'spring' as const,
          damping: 15,
          stiffness: 100,
        }}
        initial={flipHidden}
        animate={flipVisible}
        exit={flipHidden}
      >
        {props.children}
      </motion.div>
    </div>
  );
}
