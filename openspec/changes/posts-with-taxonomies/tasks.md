# Tasks

## 1. Posts collection

- [x] 1.1 Move `apps/damnthat.tv/content/words` to `apps/damnthat.tv/content/posts`. Set `kind: project` on `archaic-horizon-net-label` and remove its `project` tag. Set `kind: article` on `react-16s-stellar-new-portal-api`. Move `lib/content/fixtures/words` to `lib/content/fixtures/posts`, set `kind: article` on each fixture, and set `kind: project` on one of them. Add a fixture root outside `fixtures/posts` whose only post has a blank kind. Verify `content/words` and `fixtures/words` are gone, and the two published frontmatter files match those kind assignments.
- [x] 1.2 Add a required `kind` string to `ContentPost` and the post parser in `lib/content/read.ts`. Read `content/posts` instead of `content/words`. Throw when kind is missing, blank, or not a string. Verify `pnpm --filter @damn-that-television/damnthat.tv exec jest --watchAll=false lib/content/read.test.ts` passes: the sample hero is `/content-images/posts/sample-post/hero.jpg`, Archaic Horizon is kind `project` with no `project` tag, the React 16 portals post is kind `article`, draft filtering and date ordering still hold, and reading the blank-kind fixture root throws.

## 2. Posts routes

- [x] 2.1 Move `app/(main)/words` to `app/(main)/posts`, including the index, `[uid]` page, both layouts, and `component/tags.tsx`. Rename `WordsIndex` to `PostsIndex`. Leave the index without a collection heading, link entries to `/posts/<uid>`, and change the back link to "Back" targeting `/posts`. Show `post.kind` with the existing badge on each index entry and under the post title, separate from `tags`. Verify `app/(main)/words` is gone and those modules no longer reference `/words`.
- [x] 2.2 Update `app/(main)/posts/page.test.tsx` and `app/(main)/posts/[uid]/page.test.tsx`, including the `ContentPost` helper. Assert there is no "Posts belong here" heading, `/posts/<uid>` hrefs, a visible `project` kind from the project fixture, production draft omission, Archaic Horizon showing kind `project` without a `project` tag, the Open Graph image `/content-images/posts/archaic-horizon-net-label/meta.jpg`, and a "Back" link to `/posts`. Verify `pnpm --filter @damn-that-television/damnthat.tv exec jest --watchAll=false app/\(main\)/posts` and `pnpm --filter @damn-that-television/damnthat.tv typeCheck` both succeed.

## 3. Redirects and résumé link

- [x] 3.1 Add permanent redirects in `apps/damnthat.tv/next.config.js`: `/words` to `/posts`, `/words/:uid` to `/posts/:uid`, and `/content-images/words/:path*` to `/content-images/posts/:path*`. Verify a Jest test that loads `next.config.js` expects those three rules with `permanent: true`, and `pnpm --filter @damn-that-television/damnthat.tv exec jest --watchAll=false next.config.test` passes.
- [x] 3.2 Point the Archaic Horizon item in `content/resume/index.mdx` at `/posts/archaic-horizon-net-label`. Verify `lib/content/read.test.ts` asserts that résumé link and no longer finds `/words/archaic-horizon-net-label`, and `pnpm --filter @damn-that-television/damnthat.tv exec jest --watchAll=false lib/content/read.test.ts` passes.

## 4. Integration

- [x] 4.1 Load `/posts`, `/posts/archaic-horizon-net-label`, `/posts/react-16s-stellar-new-portal-api`, `/words`, `/words/archaic-horizon-net-label`, `/words/does-not-exist`, and `/content-images/words/archaic-horizon-net-label/meta.jpg` against the dev server. Verify the index lists both posts with kinds `project` and `article`, both post pages render on the shared template, `/words` and the known post respond 308 to the posts URLs, the unknown uid responds 308 to `/posts/does-not-exist` and that destination is not found, and the image URL responds 308 to `/content-images/posts/archaic-horizon-net-label/meta.jpg`, which returns the image. Confirm `/` and `/resume` still render, and the résumé Archaic Horizon link points at `/posts/archaic-horizon-net-label`. Draft hiding stays covered by the reader and page tests from groups 1 and 2.
