'use client';
import { motion } from 'motion/react';
import { useHasMounted } from '@workspace/ui/hooks/use-has-mounted';
import Eye from './eye';
import { clsx } from 'cn';

export function PageLoader() {
  const hasMounted = useHasMounted();
  return (
    <div
      className={clsx(
        'bg-pepto text-deep fixed inset-0 flex items-center justify-center transition-opacity duration-500 ease-out',
        { 'opacity-0': !hasMounted },
      )}
    >
      <div>
        <motion.div
          className="mb-4 flex justify-center"
          initial={{ scale: 0.5 }}
          animate={{ scale: [0.7, 0.5, 0.7] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <Eye className="w-20" />
        </motion.div>
        <p className="text-center font-medium">Loading, hang tight!</p>
      </div>
    </div>
  );
}
