import {
  Children,
  createElement,
  isValidElement,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '@workspace/ui/lib/utils';
import { Prose } from '@workspace/ui/components/typography/prose';

const proseClass = 'prose xl:prose-lg mx-auto';

const proseBlockTags = new WeakMap<
  (props: HTMLAttributes<HTMLElement>) => ReactNode,
  string
>();

function block(
  tag:
    | 'p'
    | 'h1'
    | 'h2'
    | 'h3'
    | 'h4'
    | 'h5'
    | 'h6'
    | 'ul'
    | 'ol'
    | 'blockquote',
) {
  function ProseBlock(props: HTMLAttributes<HTMLElement>) {
    return (
      <Prose className={proseClass} data-content-prose="">
        {createElement(tag, props)}
      </Prose>
    );
  }

  proseBlockTags.set(ProseBlock, tag);
  return ProseBlock;
}

function unwrapProseChildren(children: ReactNode, className?: string) {
  return Children.map(children, (child) => {
    if (!isValidElement(child) || typeof child.type !== 'function') {
      return child;
    }

    const tag = proseBlockTags.get(
      child.type as (props: HTMLAttributes<HTMLElement>) => ReactNode,
    );
    if (!tag) {
      return child;
    }

    const props = child.props as HTMLAttributes<HTMLElement>;
    return createElement(tag, {
      ...props,
      className: cn(className, props.className),
    });
  });
}

function plainCaptionChildren(children: ReactNode) {
  return unwrapProseChildren(children, 'm-0');
}

export { plainCaptionChildren, unwrapProseChildren };

export const proseBlocks = {
  p: block('p'),
  h1: block('h1'),
  h2: block('h2'),
  h3: block('h3'),
  h4: block('h4'),
  h5: block('h5'),
  h6: block('h6'),
  ul: block('ul'),
  ol: block('ol'),
  blockquote: block('blockquote'),
};
