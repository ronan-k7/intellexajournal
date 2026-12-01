# Intellexa Journal — SEO update notes

## Implemented in this project

- Preserved both Alina Habba articles, their original slugs, headlines and article bodies. No duplicate article was deleted, redirected or canonicalized to the other.
- Top Stories and Latest follow publication order. Six specified client articles move into fixed leading positions in their respective homepage category sections after they leave the upper news sections. Dedicated category pages continue following publication order.
- Removed ordinary editorial stories from the Partner Content slot. The sponsored-content component now displays only articles explicitly marked as sponsored.
- Added relevance-weighted related-story selection and improved editor-selected related links for the Alina Habba, Mark Rossini and Wanda Vázquez coverage.
- Added topic archive pages for Alina Habba, Mark Rossini and Wanda Vázquez Garced, with links from article pages and direct topic links in the footer. The homepage People & Case Files panel and header/mobile menu entry have been removed.
- Added a rolling `/news-sitemap.xml` route for articles published within the previous 48 hours and listed it in `robots.txt`.
- Kept `/sitemap.xml` as the canonical Next.js sitemap route. The SEO generation script no longer creates competing static sitemap or RSS files.
- Added `public/data/search-index.json`, a compact search dataset containing titles, excerpts and keywords. The client-side header search no longer imports full article bodies.
- Made the header search accent-insensitive, so searches such as “Wanda Vazquez” can match “Wanda Vázquez”.
- Corrected newsroom author URLs in article structured data and made the optional article modification date consistent across metadata, JSON-LD and sitemap output.
- Added a source-reference section to the standard article template when verified source records are present.
- Reduced the three responsive feature templates to one native H1 for mobile-first indexing while retaining the desktop visual heading and its accessibility role.
- Added pre-dev and pre-build generation of the search index and `robots.txt`.
- Prevented unpublished article records from being returned by direct article lookup.

## Editorial checks still required

- The two Alina Habba articles remain substantially similar by request. They are still independently accessible and have not been redirected or merged. This leaves the duplicate-content concern unresolved.
- 52 article publication dates precede the current domain registration date shown in ICANN. They were preserved; verify the original publication history before changing them.
- 74 articles do not currently contain a structured `sources` list. No source URLs were invented. Add verified primary and secondary references during editorial review.
- Headlines and allegations in sensitive legal or political coverage still require human fact-checking and neutral editorial review.
- Search Console indexing and rankings cannot be guaranteed by code changes. Recheck the affected URLs after deployment and allow Google to recrawl them.

## Deployment

1. Install dependencies with `npm install`.
2. Run `npm run seo` if you edit article data before building.
3. Run `npm run build` and deploy the complete project.
4. In Search Console, inspect the priority article URLs and submit `/news-sitemap.xml` if desired. The existing `/sitemap.xml` remains in place.

A production build was not completed in the preparation environment because package installation could not reach the npm registry. JavaScript/JSX syntax, JSON validity, local imports, article preservation, related-story references and local article image paths were checked.

## Homepage placement revision

- Removed the People & Case Files homepage panel, desktop navigation link and mobile menu link. The existing topic archive URLs remain accessible; the footer has direct links to the three individual topics.
- Restored conditional homepage category pinning for the six specified client articles, using the supplied order within each category. Top Stories and Latest continue updating as new articles are published. No article appears twice within the homepage's main content sections.
- Dedicated category landing pages are unchanged and retain chronological ordering. No article data, headline, publication date or URL was changed.
- `node scripts/test-homepage-stories.mjs` passed on the current dataset, simulated batches of 1, 5, 10, 17, 25 and 40 newly published articles, and missing/short/empty feed cases. All 53 JS/JSX source files parsed successfully. A full production build and visual browser test were not performed for this revision.

## Article tag navigation revision

- Removed the standalone Topic Archives section from normal and all special article-detail templates. Existing tags referring to Alina Habba, Mark Rossini or Wanda Vázquez Garced now link directly to their existing individual topic archives, including supported spelling variants. Other tags retain their original appearance as plain text. A relevant archive link is included in the existing tag row if no visible keyword already links to it.
- Preserved the footer topic links, topic archive routes, homepage pinning, article data and article URLs.
- Validation: tag-to-topic mapping (including accented/unaccented variants), fallback for tags without topic pages, preservation of relevant archive links across all 80 published articles, and syntax parsing of all 53 JS/JSX source files passed. Existing homepage pinning regression test also passed. No production build or live browser test was performed for this revision.
