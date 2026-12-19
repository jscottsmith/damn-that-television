import {
  Children,
  Fragment,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cn } from '@workspace/ui/lib/utils';
import { Prose } from '@workspace/ui/components/typography/prose';

const proseClass = 'prose xl:prose-lg mx-auto';

const proseTags = new Set([
  'p',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'blockquote',
]);

function flatten(children: ReactNode): ReactNode[] {
  const items: ReactNode[] = [];

  Children.forEach(children, (child) => {
    if (child == null || typeof child === 'boolean') {
      return;
    }

    if (
      isValidElement<{ children?: ReactNode }>(child) &&
      child.type === Fragment
    ) {
      items.push(...flatten(child.props.children));
      return;
    }

    items.push(child);
  });

  return items;
}

function isProseNode(node: ReactNode) {
  if (typeof node === 'string' || typeof node === 'number') {
    return true;
  }

  return (
    isValidElement(node) &&
    typeof node.type === 'string' &&
    proseTags.has(node.type)
  );
}

export function ContentBody({ children }: { children?: ReactNode }) {
  const nodes = flatten(children);
  const output: ReactNode[] = [];
  let run: ReactNode[] = [];

  function flush() {
    if (run.length === 0) {
      return;
    }

    output.push(
      <Prose key={`prose-${output.length}`} className={proseClass}>
        {run}
      </Prose>,
    );
    run = [];
  }

  for (const node of nodes) {
    if (typeof node === 'string' && node.trim() === '') {
      continue;
    }

    if (isProseNode(node)) {
      run.push(node);
      continue;
    }

    flush();
    output.push(node);
  }

  flush();

  return <>{output}</>;
}

export function plainCaptionChildren(children: ReactNode) {
  return Children.map(children, (child) => {
    if (!isValidElement<{ className?: string }>(child) || child.type !== 'p') {
      return child;
    }

    return cloneElement(child as ReactElement<{ className?: string }>, {
      className: cn('m-0', child.props.className),
    });
  });
}
