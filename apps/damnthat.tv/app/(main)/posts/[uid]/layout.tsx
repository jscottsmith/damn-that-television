import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import { type PropsWithChildren } from 'react';

export default function Layout(props: PropsWithChildren) {
  return (
    <>
      <header className="mb-3 md:mb-6 xl:mb-8">
        <nav>
          <Link href="/posts" className="text-md flex items-center gap-2">
            <ArrowLeftIcon className="w-6" />
            Back
          </Link>
        </nav>
      </header>
      {props.children}
    </>
  );
}
