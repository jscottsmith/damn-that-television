import type { ComponentType, SVGProps } from 'react';

type AppChromeRouteIcon = ComponentType<SVGProps<SVGSVGElement>>;

type AppChromeRoute = {
  title: string;
  absolutePath: string;
  icon: AppChromeRouteIcon;
  children?: AppChromeRoutes;
};

export type AppChromeRoutes = { [key: string]: AppChromeRoute };
