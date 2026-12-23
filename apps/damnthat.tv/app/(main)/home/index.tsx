import { Introduction } from './components/introduction';
import { HeroCanvas } from './hero-canvas';

export function Home({ introduction }: { introduction: string }) {
  return (
    <>
      <HeroCanvas />
      <Introduction source={introduction} />
    </>
  );
}
