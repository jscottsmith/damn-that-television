import Link from 'next/link';
import { Button, type ButtonSize } from '@workspace/ui/components/button';
import { NAVIGATION_LINKS } from '@/constants/app';

export function NavLinks(props: {
  linkClassName?: string;
  buttonClassName?: string;
  buttonSize?: ButtonSize;
}) {
  return NAVIGATION_LINKS.map((link) => (
    <Link className={props.linkClassName} href={link.href} key={link.href}>
      <Button className={props.buttonClassName} size={props.buttonSize}>
        {link.label}
      </Button>
    </Link>
  ));
}
