# Proposal

## Why

Writing is a single `words` collection: files live under `content/words`, and the public routes are `/words` and `/words/<uid>`. That name is one kind of page, not the content model. Archaic Horizon is a project and the React 16 portals piece is an article, but both are forced through the same words-shaped pipeline. A generic post with a kind lets those share one reader, one template, and one URL scheme, and lets a later kind be added as content instead of a new section of the app.

## What Changes

- Replace the words collection with posts. Each post has one kind, stored apart from tags. Archaic Horizon (`archaic-horizon-net-label`) is `project`, and its existing `project` tag is removed. The React 16 portals post (`react-16s-stellar-new-portal-api`) is `article`.
- **BREAKING**: Canonical routes become `/posts` and `/posts/<uid>`. `/posts` lists every published post, newest first, and shows each post's kind. `/posts/<uid>` uses the same post template for every kind.
- **BREAKING**: `/words` permanently redirects to `/posts`, and `/words/<uid>` permanently redirects to `/posts/<uid>`. The destination keeps today's published, draft, and missing-uid behavior.
- Move post files from `content/words/<uid>` to `content/posts/<uid>`. Image URLs follow that directory, so `/content-images/words/...` permanently redirects to `/content-images/posts/...`.
- Update the in-repo résumé link that still points at `/words/archaic-horizon-net-label`.
- Rename code, routes, fixtures, and tests that refer to the words collection so they refer to posts. Leave unrelated uses of the word "words" alone (résumé keywords, canvas lyrics, typography).

Adding another kind is a frontmatter value on a post. It does not add a route, a reader, or a template.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `site-content`: The writing index and post pages move from `/words` to `/posts`, each post gains a kind that the index and the post page show, and the old words URLs and words image URLs permanently redirect. Homepage introduction, résumé structure, and the Prismic-free media rule stay as they are.

## Impact

- `apps/damnthat.tv`: `app/(main)/words` moves to `app/(main)/posts`; `lib/content/read.ts` reads `content/posts` and exposes kind; `lib/content/types.ts` and `lib/content/fixtures/words` follow. The résumé MDX link and both published posts' frontmatter change. `next.config.js` gains the permanent redirects. `app/content-images/[...path]` keeps serving files from the content root, now under `posts/`.
- `openspec/specs/site-content/spec.md`: writing index, post URL, and unpublished-post requirements change; kind and redirect requirements are added.
- Homepage and résumé content types stay separate from posts. No new dependency.
