# Solite Icons docs

A Next.js 16 and Fumadocs site with MDX guides, static documentation search, rendered React examples, and an interactive collection browser. The repository contains an unpublished 0.3.0 candidate with 553 icons, including 300 additions; npm latest remains 0.2.1 with 253 icons.

## Run locally

Use Node.js 22 or newer. From the repository root, install the locked dependencies and preview the published collection:

```sh
npm ci
npm --prefix website ci
npm --prefix website run dev
```

The development server runs at `http://localhost:3000`. The docs app has its own dependency lockfile and is not included in the published library files.

The package manifest and lockfile pin `solite-icons@0.2.1` from npm. The docs can run and build with that published collection. To preview the expanded collection, use the local workflow below. Code samples importing new candidate APIs require the candidate in the consuming application.

## Preview the local candidate

After installing root and website dependencies, run from the repository root:

```sh
npm run docs:candidate
npm --prefix website run dev
```

`docs:candidate` builds the library, packs the local 0.3.0 candidate under `output/`, and installs that archive into the website's `node_modules` with no saved dependency or lockfile changes. It does not publish anything. React previews, metadata, counts, and SVG downloads should all come from that installed candidate.

To restore the registry dependency recorded in the website lockfile:

```sh
npm run docs:restore
```

This runs `npm ci` in `website/` and restores the published collection for docs development and builds. Re-run `docs:candidate` to preview the expanded collection and new APIs. Do not replace the pinned dependency with an unpublished registry version. After npm publication, update both the website dependency and lockfile to the published version, reinstall, and rebuild.

## Write a guide

Add an `.mdx` file in `website/content/docs/`, with `title` and `description` frontmatter. Add its filename to `meta.json` to control navigation order. The layout supplies code highlighting, copy buttons, in-page navigation, theme switching, mobile navigation, and full-text search.

The MDX component mapping in `components/mdx.tsx` exposes:

- `<DocsIntro />`: the React-first introduction, install command, source links, and license.
- `<ExampleBoard />`: a specimen of actual named React components.
- `<IconPlayground />`: size, stroke, color, and canvas controls, with copyable JSX.
- `<IconBrowser />`: all icons, name/category filters, size controls, React imports, and SVG downloads.

`scripts/sync-assets.mjs` copies downloads from the installed icon package before each build. Derive collection counts and search data from that same package; do not hardcode a candidate total into shared introduction copy. Keep explicit release totals in versioned release notes.

## Build and check

```sh
npm --prefix website run build
npm --prefix website run typecheck
```

The site exports to `website/out/`. A static host must serve each directory's `index.html`. Do not run `next start`, which is not used for an exported site.

Run both checks after `npm run docs:candidate` when validating this branch. Also verify a base-path build before release. At the repository root, `npm run test:browser` runs the Playwright and axe package fixtures after Chromium installation with `npx playwright install chromium`. It checks accessible names, complete controls, refs, hydration, and lazy transitions. Manual VoiceOver/NVDA verification is separate; record software versions and results using `content/docs/accessibility.mdx`. Do not claim those checks ran without an actual record.

For local verification of an exported build:

```sh
python3 -m http.server 3000 --directory website/out
```

## Deploy

For a root domain, use the default build and deploy `website/out/` to any static host.

For GitHub Pages under the repository name:

```sh
DOCS_BASE_PATH=/solite-icons npm --prefix website run build
```

Then deploy `website/out/` at `https://YOUR-ACCOUNT.github.io/solite-icons/`. The build applies the prefix to internal links, the local search index, and downloadable SVG files. A base-path build must be served under that path. Rebuild if you change the hosting path.

For Vercel, select `website` as the project's root directory. The standard Next.js framework configuration uses its build command. Leave `DOCS_BASE_PATH` empty for a normal Vercel domain. No API keys or hosted search service are needed.

The CI workflow builds the docs and uploads the output as the `solite-icons-docs` artifact. The production Vercel project is `solite-icons` in the Aurra account, using root directory `website`, build command `npm run build`, and automatic output detection. Its custom domain is `solite-icons.nikola33.dev`.

## README preview

The README image is a raster capture of actual React-rendered markup, not an AI mockup. After installing root and website dependencies, run:

```sh
npm run preview:render
```

This writes `output/react-preview.html`. Open it in a browser, or regenerate the PNG with Chrome:

```sh
google-chrome --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
  --force-device-scale-factor=2 --window-size=960,660 \
  --screenshot="$PWD/assets/react-preview.png" \
  "file://$PWD/output/react-preview.html"
```

The image lives at `assets/react-preview.png` and is included in the package so the README image also resolves after installation. `output/` is temporary and ignored.

## Brand assets

The approved S mark was developed with the built-in ImageGen tool. Historical teal concepts, the refined concept PNG, and exact prompts are in `assets/brand/` at the repository root. The clean SVG, Apple icon, and social image served by the website are in `public/brand/`. `components/solite-logo.tsx` uses the same SVG path with `currentColor` for theme support. Keep that path synchronized when changing the mark.

`DESIGN.md` at the repository root records the blue drawing-specimen identity. The README uses an absolute logo URL so the image also resolves on npm without depending on a local package asset.

The root metadata prefixes favicon and sharing-image paths with `DOCS_BASE_PATH`. For an alternate host, set `DOCS_SITE_URL` as well, for example `DOCS_SITE_URL=https://nikola-limpet.github.io DOCS_BASE_PATH=/solite-icons npm --prefix website run build`.

## Static icon pages and packs

The docs export a page at `/icons/<name>/` for every icon in the installed manifest. Keep the icon directory, SVG downloads, React examples and sharing images on that same version. The build also generates `sitemap.xml` and `robots.txt`. Use `DOCS_SITE_URL` for the origin and `DOCS_BASE_PATH` for the optional subdirectory.

Define a pack in `lib/pack-catalog.json` with a unique slug, short use case, selection of published icons and a labeled example. The pack list, related links, share image and ZIP use that definition. Each ZIP contains the original SVGs, a React example, a readme and the installed MIT license. To check a static export after building, run `npm --prefix website run check:export` from the repository root with the same environment variables used for the build.

## Checkout example

The documentation at `/checkout/` previews the same file it offers for download. At build time, `lib/checkout.ts` replaces icon placeholders in `examples/checkout.html` with the SVGs from the installed package and adds its MIT license. The page embeds the resulting HTML in the preview and the download link so both work on hosts that rewrite HTML filenames. Keep the file independent of external scripts, fonts and images. The export check compares the drawings against the current release.

## Iconify collections

The asset sync step generates `public/iconify/solite.json` and one JSON file per pack from the installed package. Keep the full collection and subsets on the same `solite` prefix. Use the files as local collections with Iconify. The export check reconstructs each SVG from its JSON body and verifies the license and pack membership. The release being served comes from the website lockfile.

Production builds can set `INDEXNOW_KEY` to a site-specific 32-character lowercase hex string. The build places its plain-text verification file at the root of the host. Keep the value outside Git. Builds do not send any search submissions.

## Payment starter and shadcn registry

The root `registry.json` describes `registry/solite-payments.tsx`. To rebuild the two public JSON files from the repository root, run these commands.

```sh
npx shadcn@latest registry validate ./registry.json
npx shadcn@latest build registry.json -o website/public/r
npx oxfmt --write website/public/r
```

The docs page, source view and starter archive all read the built registry item. The source test checks the item against the root component. The starter uses the released package even in a candidate docs build. Its project files are in `examples/payment-starter`. The export step adds the payment component and license when assembling the ZIP. Extract the ZIP into an empty directory before running `npm install` and `npm run build`.

The starter uses shadcn/ui’s Base UI Nova preset. Keep its license with the primitives. The two payment preview PNGs in `public/examples` show the installed picker with Card selected, order #024 and a pending badge inside a 480px wide container with 24px padding, rendered at twice that resolution.

## Custom downloads and diagrams

The pack builder reads the installed release’s generated Iconify data and MIT notice. Only known names from the URL fragment enter an archive. The browser creates the ZIP locally. Its HTML preview and embedded CSS masks should work when opened from disk.

The same build step writes the draw.io libraries and editable diagrams to `public/diagrams/`. The static route `/starters/solite-mermaid.zip` bundles the diagrams with the local icons, renderer and license. Edit the workflow names, labels and icon choices in `lib/diagram-flows.json`. Test the downloaded ZIP by running `npm install` and `npm run build` in an empty extraction directory with Node.js 22 or later. The diagram dependencies stay outside the site bundle.
