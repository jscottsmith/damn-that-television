import { CardPageLayout } from '@/components/card-page-layout';
import { type PropsWithChildren } from 'react';

export default function Layout(props: PropsWithChildren) {
  return <CardPageLayout>{props.children}</CardPageLayout>;
}
