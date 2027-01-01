# Shosha

Shosha is a multilingual music, stories, and playful-discovery experience for
babies and toddlers aged 0–3, with a parent-managed experience.

## Development

Requirements: Node.js 22.12 or later and pnpm.

```powershell
pnpm install
pnpm run dev
```

Useful checks:

```powershell
pnpm run check:env
pnpm run typecheck
pnpm test
pnpm run build
```

The repository is a pnpm monorepo. The public web app is in `apps/web`; parent
and admin experiences are in `apps/parents` and `apps/admin`.

## Launch readiness

**This repository is not yet ready for public launch or paid promotion.**

Before launch:

- Replace the forthcoming/preview content with reviewed, licensed, age-appropriate
  content, and verify that public marketing claims match the live product.
- Complete and obtain professional review for the draft terms, privacy, cookie,
  child-safety, consent, subscription, and accessibility policies. Several
  documents still contain `TBD` fields and explicitly require legal review.
- Confirm production authentication, API, database, support, analytics/cookie,
  and payment configuration; publish accurate contact, pricing, cancellation,
  and data-handling details.
- Configure the production domain and canonical URL, then set the absolute
  Open Graph image URL for the approved social-sharing image. Configure
  crawl/indexing rules and sitemap.
- Run the full release checks and verify the deployed site, forms, and all
  language/direction variants on supported devices.

Writing a policy or passing a build does not prove that the corresponding
product controls or legal requirements are implemented.

The web app includes Shosha favicon, touch, and PWA icon assets under
`apps/web/public`.

## Architecture

See [the Shosha master architecture specification](SHOSHA_MASTER_ARCHITECTURE_SPECIFICATION.md)
and the [policy index](policies/README.md).
