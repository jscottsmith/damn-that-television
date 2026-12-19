'use server';
import type { BundledLanguage } from 'shiki';
import { getSingletonHighlighter } from 'shiki';
import './index.css';

const THEME = 'material-theme';
const htmlCache = new Map<string, Promise<string>>();

interface Props {
  children: string;
  lang: BundledLanguage;
}

async function highlightCode(code: string, lang: BundledLanguage) {
  const cacheKey = `${lang}:${code}`;
  const cached = htmlCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const pending = getSingletonHighlighter({
    themes: [THEME],
    langs: [lang],
  }).then((highlighter) =>
    highlighter.codeToHtml(code, {
      lang,
      theme: THEME,
    }),
  );

  htmlCache.set(cacheKey, pending);
  return pending;
}

export async function CodeBlock(props: Props) {
  const out = await highlightCode(props.children, props.lang);

  return <div dangerouslySetInnerHTML={{ __html: out }} />;
}
