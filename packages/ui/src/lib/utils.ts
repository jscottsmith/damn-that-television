import { createCn } from 'cn/config';

/** Custom theme scales from the shared Tailwind theme */
export const cn = createCn({
  extend: {
    theme: {
      shadow: ['hard', 'hard-xs', 'hard-sm'],
    },
  },
});
