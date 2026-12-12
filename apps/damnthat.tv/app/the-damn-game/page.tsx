import type { Metadata } from 'next';
import { pageTitle } from '@/constants/app';
import TheDamnGameContainer from './game/components/TheDamnGameContainer';
import './game/sass/root.scss';

export const metadata: Metadata = {
  title: pageTitle('The Damn Game'),
  description: 'Kill the TVs. Space, click, or tap to shoot.',
};

export default function Page() {
  return <TheDamnGameContainer />;
}
