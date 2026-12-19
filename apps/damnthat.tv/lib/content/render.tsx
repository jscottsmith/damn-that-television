import { compileMDX, type MDXRemoteProps } from 'next-mdx-remote/rsc';
import { createContentMdxComponents } from './components';

type MdxComponents = NonNullable<MDXRemoteProps['components']>;

export async function renderContentMdx(
  source: string,
  input: {
    contentRoot: string;
    directory: string;
    prose?: boolean;
    contentBody?: boolean;
    components?: MdxComponents;
  },
) {
  const { content } = await compileMDX({
    source: input.contentBody
      ? `<ContentBody>\n\n${source}\n\n</ContentBody>`
      : source,
    components: {
      ...createContentMdxComponents(input),
      ...input.components,
    },
    options: {
      // Posts use JSX expressions such as `className="md:grid-cols-2"`. The résumé narrative uses MDX components.
      parseFrontmatter: false,
      blockJS: false,
    },
  });

  return content;
}
