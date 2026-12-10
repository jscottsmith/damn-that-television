# Spec Delta

## MODIFIED Requirements

### Requirement: Writing index lists published posts
The `/posts` page SHALL list posts stored in the repository, including every kind. Each entry SHALL show its title, description, thumbnail, kind, tags, and a link to the post. Entries SHALL be ordered by publish date, newest first. In production, only published posts SHALL appear. The index SHALL NOT show a collection heading.

#### Scenario: Published posts are listed newest first
- **WHEN** a visitor opens `/posts` in production
- **THEN** each published post appears with its title, description, thumbnail, kind, and tags
- **AND** posts are ordered by publish date descending

#### Scenario: Project and article posts share the index
- **WHEN** a visitor opens `/posts`
- **THEN** the Archaic Horizon post and the React 16 portals post are both listed
- **AND** the Archaic Horizon entry shows the kind `project`
- **AND** the React 16 portals entry shows the kind `article`

#### Scenario: Draft posts are omitted in production
- **WHEN** a post is marked unpublished and a visitor opens `/posts` in production
- **THEN** that post is not listed

#### Scenario: Draft posts are visible outside production
- **WHEN** a post is marked unpublished and a visitor opens `/posts` outside production
- **THEN** that post is listed

### Requirement: A post is available at its existing URL
A published post SHALL be available at `/posts/<uid>`, where `<uid>` is the post's existing identifier. The page SHALL show the hero image, title, kind, and tags, and SHALL render prose, galleries, code blocks, and embeds that the post contains. Every kind SHALL use that same page. The page SHALL include a link to `/posts`. Page metadata SHALL use the post's meta title, meta description, and meta image when those are set, and SHALL fall back to the post title when meta title is absent.

#### Scenario: Published post renders
- **WHEN** a visitor opens `/posts/<uid>` for a published post
- **THEN** the hero image, title, kind, and tags are shown
- **AND** the post body renders its prose, galleries, code blocks, and embeds
- **AND** a link to `/posts` is shown

#### Scenario: Project and article posts use the same page
- **WHEN** a visitor opens `/posts/archaic-horizon-net-label` and `/posts/react-16s-stellar-new-portal-api`
- **THEN** both pages show a hero, title, kind, tags, and body
- **AND** the Archaic Horizon page shows the kind `project` and does not show a `project` tag
- **AND** the React 16 portals page shows the kind `article`

#### Scenario: Metadata uses post fields
- **WHEN** a published post has a meta title, meta description, and meta image
- **THEN** the page metadata uses those values
- **AND** the Open Graph image uses the meta image

#### Scenario: Metadata falls back to the title
- **WHEN** a published post has no meta title
- **THEN** the page title uses the post title

### Requirement: Unpublished and missing posts are not publicly available
In production, an unpublished post SHALL respond as not found at `/posts/<uid>`. A uid that does not match any post SHALL respond as not found in every environment. Outside production, an unpublished post SHALL still render.

#### Scenario: Draft post is hidden in production
- **WHEN** a visitor opens `/posts/<uid>` in production for an unpublished post
- **THEN** the response is not found

#### Scenario: Draft post renders outside production
- **WHEN** a visitor opens `/posts/<uid>` outside production for an unpublished post
- **THEN** the post renders

#### Scenario: Unknown uid is not found
- **WHEN** a visitor opens `/posts/<uid>` for a uid that has no post
- **THEN** the response is not found

## ADDED Requirements

### Requirement: Each post has one kind
Each post SHALL have exactly one kind, stored separately from its tags. The kind SHALL be a non-empty string. `archaic-horizon-net-label` SHALL use the kind `project` and SHALL NOT include `project` in its tags. `react-16s-stellar-new-portal-api` SHALL use the kind `article`. A post with a missing or blank kind SHALL NOT be returned as a post. Adding a kind SHALL NOT require a new route or a new page template.

#### Scenario: Published posts expose their kind
- **WHEN** posts are read from the repository
- **THEN** `archaic-horizon-net-label` has kind `project` and does not have a `project` tag
- **AND** `react-16s-stellar-new-portal-api` has kind `article`

#### Scenario: A post without a kind is rejected
- **WHEN** a post file has a missing or blank kind
- **THEN** reading posts fails rather than returning that post as published

### Requirement: Previous words URLs permanently redirect to posts
A request to `/words` SHALL permanently redirect to `/posts`. A request to `/words/<uid>` SHALL permanently redirect to `/posts/<uid>`. The destination SHALL then follow the posts index and post rules, including draft hiding and not-found behavior. A request to `/content-images/words/<path>` SHALL permanently redirect to `/content-images/posts/<path>`.

#### Scenario: Words index redirects
- **WHEN** a visitor requests `/words`
- **THEN** the response permanently redirects to `/posts`

#### Scenario: Words post redirects
- **WHEN** a visitor requests `/words/archaic-horizon-net-label`
- **THEN** the response permanently redirects to `/posts/archaic-horizon-net-label`

#### Scenario: Draft words URL redirects and stays hidden
- **WHEN** a visitor requests `/words/<uid>` in production for an unpublished post
- **THEN** the response permanently redirects to `/posts/<uid>`
- **AND** that destination responds as not found

#### Scenario: Unknown words uid redirects
- **WHEN** a visitor requests `/words/<uid>` for a uid that has no post
- **THEN** the response permanently redirects to `/posts/<uid>`
- **AND** that destination responds as not found

#### Scenario: Words image URL redirects
- **WHEN** a visitor requests `/content-images/words/<path>` for a post image that now lives under posts
- **THEN** the response permanently redirects to `/content-images/posts/<path>`
- **AND** the image is served from the repository

### Requirement: Repository links to posts use the posts URL
Content stored in the repository that links to a post SHALL use `/posts/<uid>`.

#### Scenario: Résumé links to Archaic Horizon
- **WHEN** a visitor views the résumé
- **THEN** the Archaic Horizon link targets `/posts/archaic-horizon-net-label`
