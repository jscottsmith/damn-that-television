# Design

## Context

Posts are already the reader model (`getPosts`, `getPost`, `ContentPost`), but the collection is still words-shaped. `readPosts` in `apps/damnthat.tv/lib/content/read.ts` reads only `content/words/<uid>/index.mdx` and sets `uid` from the directory name. Routes live at `app/(main)/words` and `app/(main)/words/[uid]`. The index heading is "Words belong here", links point at `/words/<uid>`, and the post layout links back with "Back(words)".

`ContentPost` has `tags` and no taxonomy. Archaic Horizon's frontmatter uses `tags: ['project']`. The React 16 portals post has an empty tag list. Image URLs are derived from the path under the content root (`/content-images/words/<uid>/...`) and served by `app/content-images/[...path]/route.ts`. `next.config.js` has no redirects. The résumé Projects group links Archaic Horizon to `/words/archaic-horizon-net-label`.

See proposal.md for why this collection becomes posts. Requirements are in `specs/site-content/spec.md`.

## Goals / Non-Goals

**Goals:**

- One flat posts directory, one posts route, and one kind string on every post.
- The current post template serves every kind.
- Old `/words` page URLs and `/content-images/words/...` image URLs permanently redirect.
- Code, fixtures, and tests that mean this collection say posts.

**Non-Goals:**

- A route, index, or template per kind.
- A filter or grouped sections on `/posts`.
- A display-name map (`project` stays the visible string `project`).
- Turning the homepage or résumé into posts.
- Renaming résumé `keywords`, the canvas `words` lyric queue, or the typography orphan comment.

## Decisions

### Kind is one required frontmatter string

Add `kind` to post frontmatter and to `ContentPost`. It is not a tag. Archaic Horizon becomes `kind: project` with `tags` removed. The React 16 portals post becomes `kind: article`.

`readPost` accepts only a non-empty string. A missing, blank, or non-string kind throws, so `getPosts` and `getPost` fail instead of publishing an unclassified post. A new kind of page is another string on another post. Uids stay globally unique because every post is a sibling directory.

Alternative: keep using `tags`. Rejected. Tags are topical labels; kind is the page kind, and Archaic Horizon would otherwise show `project` twice.

Alternative: call the field `taxonomy`. Rejected. A taxonomy is a classification system. This field is one required label.

Alternative: nest files as `content/posts/<kind>/<uid>`. Rejected. The public URL is `/posts/<uid>`, and the uid is the directory name today. Nesting would change image paths and uniqueness rules without changing the page.

### Files move from `content/words` to `content/posts`

Move `apps/damnthat.tv/content/words` to `apps/damnthat.tv/content/posts`, and `lib/content/fixtures/words` to `lib/content/fixtures/posts`. `readPosts` joins `posts` instead of `words`. Image URLs change only because `resolveContentImageSrc` mirrors the directory (`/content-images/posts/<uid>/...`). The content-images route handler stays as it is.

Each fixture post gets a kind so the reader can load them. Use `article` for the existing fixtures. Cover a second value in the index test by giving one fixture `kind: project`.

### Routes move as a tree, not a dynamic kind segment

Move `app/(main)/words` to `app/(main)/posts`, including the index, `[uid]` page, both layouts, and `component/tags.tsx`. `generateStaticParams` still returns `{ uid }`. Links and the back link target `/posts` and `/posts/<uid>`.

Rename the index component from `WordsIndex` to `PostsIndex`. The index has no collection heading. The back link reads "Back" and targets `/posts`.

Show `post.kind` with the same badge used for tags, rendered from the kind field on the index entry and under the post title. Do not push the kind into `tags`.

Alternative: `app/(main)/[kind]/[uid]`. Rejected. The chosen public URL is `/posts/<uid>` for every kind.

### Redirects live in `next.config.js`

`next.config.js` has no redirect list today. Add permanent redirects (`permanent: true`, HTTP 308):

- `/words` → `/posts`
- `/words/:uid` → `/posts/:uid`
- `/content-images/words/:path*` → `/content-images/posts/:path*`

Next evaluates these before the filesystem route, so the words routes and the old image paths do not need to stay in `app/`. Draft and unknown uids still redirect; `/posts/<uid>` applies the existing not-found rules (`getPost` returns null for a production draft or a missing uid, and the page calls `notFound()`).

Alternative: leave `app/(main)/words` in place as a redirecting route. Rejected. That keeps a words route in the app, which this change is removing.

### In-repo links

Update the Archaic Horizon item in `content/resume/index.mdx` to `/posts/archaic-horizon-net-label`. No other repository content links to `/words/<uid>`.

## Risks / Trade-offs

- [Old image URLs were sent with `Cache-Control: public, max-age=31536000, immutable`] → Pages will reference `/content-images/posts/...`, so a normal visit does not depend on the old URL. Hotlinked or previously shared image URLs depend on the redirect. Clients that refuse to follow an image redirect will break until they use the new URL. Keeping a duplicate `content/words` tree was rejected so there is one file to edit.
- [`/words/:uid` redirects before the draft check] → A production draft is not rendered at the old URL, but the redirect reveals the canonical `/posts/<uid>`, which then responds not found. That matches the spec and does not serve the draft body.
- [A future page literally named words] → `/words` is reserved as a redirect. The kind value `article` is only frontmatter.
- [Throwing on a bad kind fails the whole read] → One invalid post fails `getPosts` during build and tests. That is preferable to omitting it silently.

## Migration Plan

1. Move the content and fixture directories, then add `kind` and strip Archaic Horizon's `project` tag.
2. Point the reader, types, routes, résumé link, and tests at posts.
3. Add the three permanent redirects.
4. Rollback is reverting the change. There is no external content store to migrate. Until the redirects are deployed, `/words` URLs 404, so the redirects ship in the same change as the route move.
