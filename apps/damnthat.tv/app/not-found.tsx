import { MiniChrome } from './(mini-chrome)/chrome';
import { Custom404 } from './(mini-chrome)/custom-404';

export default function NotFound() {
  return (
    <MiniChrome>
      <Custom404 />
    </MiniChrome>
  );
}
