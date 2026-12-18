# Career Notes

An editable, source-led directory of public professional careers. The first profile follows Terence Reilly across Crocs, Stanley and HEYDUDE. Content lives in JSON files, so revisions and new profiles do not require changes to the page components.

- **Website:** [Career Notes](https://naomiyang613.github.io/career-notes/)
- **Repository:** [naomiyang613/career-notes](https://github.com/naomiyang613/career-notes)
- **Corrections:** [Open an issue](https://github.com/naomiyang613/career-notes/issues/new) with the profile, disputed claim, proposed correction and a public source. A GitHub account is required.

## Run locally

Use Node.js **22.19 or newer** and npm. The deployment workflow uses Node 24. Install the exact dependency versions recorded in the committed lockfile:

```sh
npm ci
npm run dev
```

Open [the local development site](http://127.0.0.1:3000). The dev command builds the standalone interaction script before starting Next; restart it after editing `client/browser.ts`. The default local base path is empty; the GitHub Pages prefix is supplied by the deployment workflow.

Run the checks before committing:

```sh
npm run validate:content
npm test
npm run build
npm run typecheck
```

`build` validates every content file, then runs a Next.js webpack production build and writes the static site to `out/`. Run `typecheck` after the first build so generated Next.js route types are available. Validation checks the data and source references; it cannot establish whether a source actually supports a claim or whether an external URL still works. Editors must review those manually.

To inspect a production export locally, build with local URL settings and serve `out/` with a static server:

```sh
NEXT_PUBLIC_BASE_PATH="" NEXT_PUBLIC_SITE_URL="http://127.0.0.1:8080" npm run build
npm run preview
```

Open [the exported site](http://127.0.0.1:8080). `next start` is not used for this static-export project.

## Revise an existing profile

1. Open `content/people/terence-reilly.json` in your editor or GitHub’s file editor.
2. Update the relevant fields. Preserve numeric source IDs already used elsewhere in that file.
3. Add or update source records with title, publisher, publication date, verified URL and `accessed` date. Use `""` for a source’s unknown publication date.
4. Attach the supporting IDs to each changed block’s `sourceIds`. The header uses `summarySourceIds` and `currentRoleSourceIds`.
5. Update `lastUpdated` to the date of your review in `YYYY-MM-DD` format.
6. Run the checks above, preview the affected page, then commit. Pushing or merging to `main` triggers publication.

GitHub edits can be committed to a branch and reviewed in a pull request. To undo a content revision, revert its commit and let the deployment workflow rebuild.

## Add a new profile

1. Copy `content/people/_template.json` to `content/people/your-person.json`.
2. Set `slug` to `your-person`; the filename must match. Keep `status: "draft"` while researching. Do not publish the underscore-prefixed template itself.
3. Fill in `name`, `currentTitle`, `currentOrg`, `summary`, `lastUpdated`, `industries` and the two header citation arrays. Set `locale: "en"` for the current UI.
4. Add source records with IDs unique within that profile. Add the sourced career timeline and 3–8 turning points, each with an original 80–150-word summary. Fill other sections only when evidence is available; empty publications or media arrays are allowed.
5. Add `sourceIds` to education, career, turning points, stories, media, publications and quick facts. A factual avatar caption also needs `sourceIds`. For example, a block with `"sourceIds": [1, 3]` requires sources numbered 1 and 3 in that same profile.
6. Mark an unverified block `"needsVerification": true`; it will be excluded from the public page. Keep research reminders in the top-level `needsVerification` array. Set `uncertain: true` for a career entry whose uncertainty is documented and explained in its public summary.
7. Change `status` to `published`, run validation and the production checks, and review the new page. Published profiles automatically appear in search, filters and generated routes; no routing code needs to change.

Draft files still undergo structural validation, including checking that referenced source IDs exist. Switching to `published` activates the completeness and citation requirements. A missing citation or unknown source ID fails the build and stops deployment.

## Content and image standards

See [CONTENT_GUIDE.md](CONTENT_GUIDE.md) for the editorial workflow. Prefer official company announcements, filings and biographies, followed by reputable reporting and attributable interviews. Every visible factual statement needs supporting evidence. Explain disagreements, keep unknown dates unknown, and use short attributed quotations only. Review the destination of every media or publication link. Publications must link to a lawful free copy or a legitimate purchase page.

Images must have documented permission or an appropriate reusable license. Store approved images in `public/images/`, reference them as `/images/filename.jpg`, and fill in `alt`, `credit`, `license` and `sourceUrl`; include the author in the credit or `author` field. Do not hotlink news or social-media photographs. Empty image paths produce an initials card. The card supports mouse hover, tap, keyboard activation and reduced-motion preferences.

The seed profile deliberately keeps some early-career dates and the graduation year unknown. Company records support a 2013 Crocs start; the conflicting 2011 claim remains an editorial research note. Stanley revenue figures are attributed reporting, and no authored publications or reusable portrait have been verified for this profile. Recheck current roles and links when revising it.

## Project layout

```text
app/                         Home, profile, methodology and not-found pages
components/                  Server-rendered search, flip card, citations and navigation
client/browser.ts            Small standalone interaction bundle
content/people/               One JSON file per profile; draft template
lib/schema.ts                Zod schema, citation checks and public-data filtering
lib/content.ts               Content loading and published-profile discovery
lib/i18n.ts                  UI dictionary extension point
lib/site.ts                  Site origin, asset prefix and repository links
public/                      Static assets and approved local images
scripts/validate-content.ts  Build-time content validation
tests/                       Content and visibility checks
.github/workflows/deploy.yml GitHub Pages build and deployment
```

The application uses Next.js App Router, React and TypeScript with a static export; Tailwind is available for styling, Fuse.js powers client-side fuzzy search, and Zod validates the content. Next.js generates the HTML at build time. The final export removes its client navigation and hydration scripts, then adds a small standalone bundle for search, the flip card and section highlighting. Links use normal browser navigation. This keeps the editorial pages lightweight; there is no database or server dependency at runtime.

`locale` supports `en` and `zh-CN` in the content schema, but routes and UI currently serve English. Adding Chinese requires a reviewed dictionary, translated content and locale-aware routing; setting the data field alone does not create a Chinese site. The current directory expects filenames to match slugs, so locale storage will also need extending for same-slug translations.

Blocks accept `access: "free" | "premium"`; premium blocks are excluded from public output. Accounts, subscriptions, saved profiles and payments are not implemented. Draft and premium JSON committed to this **public repository** remains readable on GitHub: these flags control publication, not confidentiality or paid access.

## Deploy to GitHub Pages

The workflow deploys the repository to [https://naomiyang613.github.io/career-notes/](https://naomiyang613.github.io/career-notes/).

1. In the repository, open **Settings → Pages** and choose **GitHub Actions** as the publishing source.
2. Push the project, including `package-lock.json`, to `main`, or run **Actions → Deploy GitHub Pages → Run workflow**.
3. The build job runs `npm ci`, tests, the validated production build and TypeScript checks. Only a successful build is uploaded and deployed.
4. Inspect the workflow result and deployed site. Repository environment protection rules may require a deployment approval if you have configured one.

The workflow sets these build-time values:

```text
NEXT_PUBLIC_BASE_PATH=/career-notes
NEXT_PUBLIC_SITE_URL=https://naomiyang613.github.io
```

Keep the site origin separate from the repository prefix. Next.js bakes the prefix into the export, so changing the repository name or domain requires updating the workflow and rebuilding. The build job has only repository read permission; the deploy job receives `pages: write` and `id-token: write`. No personal access token is needed by this workflow. See [GitHub’s custom Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) for the platform configuration.

## Optional Vercel deployment

Import the same repository into Vercel, use `npm ci` to install and `npm run build` to build, and publish the generated `out/` directory. Use the **Other** framework preset if configuring it as a plain static deployment. Set `NEXT_PUBLIC_SITE_URL` to your Vercel production origin and leave `NEXT_PUBLIC_BASE_PATH` empty. Rebuild after changing either value. The Pages workflow can remain in the repository if you want to maintain both deployments. See [Vercel’s build configuration guide](https://vercel.com/docs/builds/configure-a-build) for the framework, command and output-directory settings.

The deployment workflow audits the profile with mobile Lighthouse through the compressed preview server and requires at least 90 in performance, accessibility, best practices and SEO. Performance and accessibility should be checked against the production export. A Lighthouse score of 90+ is a target, not a guarantee made by this README; scores depend on the tested build, device simulation and hosting environment.

## Planned custom domain

The intended custom domain is `careerstoryai.com`; it is not bound by this initial deployment. When connecting it, configure DNS and the domain in GitHub Pages, then change the build origin to `https://careerstoryai.com`, clear the `/career-notes` base path, and rebuild. Keep the current GitHub Pages configuration until domain setup is ready.
