# Editing Career Notes

Profiles live in `content/people/<slug>.json`. You can edit them in GitHub's file editor or in a local checkout. No application changes are needed to add another English profile. The build validates every JSON file before producing the site.

## Add a profile

1. Copy `_template.json` to a lowercase filename such as `person-name.json` and give it the same `slug`.
2. Keep `status: "draft"` while researching. Drafts and underscore-prefixed templates are never included in pages, search, or metadata.
3. Add sources first. Give each a unique positive integer `id`, a descriptive `title`, `publisher`, publication `date`, exact `url`, and `accessed` date in `YYYY-MM-DD` format. An undated source uses `date: ""`; use a year or month only when that is the precision available.
4. Add claims with `sourceIds` pointing to those source IDs. Use `summarySourceIds` for the introduction and `currentRoleSourceIds` for the name, current title, and organization. Every education entry, career role, turning point, story, interview, publication, and quick fact needs a supporting source.
5. Fill in `industries`, `lastUpdated`, and the required profile fields. Published profiles require a career timeline and 3–8 turning points of 80–150 words each.
6. Run `npm run validate:content` and `npm test`, then `npm run build`. Review the rendered page and every link before setting `status: "published"` and deploying.

## Research and writing

- Prefer company releases, filings, university records, and official biographies. Next use reputable business/trade reporting and the person's original interviews. Aggregators may corroborate a claim but should not establish it alone.
- Open each URL and confirm that its content supports the exact claim. A successful status code does not establish accuracy. Save its access date. Recheck time-sensitive titles and employment dates when updating a profile.
- Write original summaries. Attribute reported estimates and distinguish projections from realized results. Avoid presenting correlation or a company's outcome as proof of one person's sole responsibility.
- If sources conflict, describe both versions, cite both, and set `uncertain: true` on the career entry. Do not turn an imprecise year into an invented month or day. Leave unknown dates blank and explain the uncertainty in the sourced summary.
- Direct quotations must contain fewer than 25 words, be accurate, and link to the original source. Observe source-specific copyright limits across the whole profile, not just each block.
- Store unresolved material as a block with `needsVerification: true` or in the top-level `needsVerification` notes array. These notes and blocks are removed before public rendering and are absent from client data and metadata. Do not put private or sensitive personal information in repository files, even in drafts.
- An empty publications list means the editors have not verified an eligible authored work. It does not mean the person has never published anything. Interviews about the person belong in `media`, not `publications`.

## Example career entry

```json
{
  "org": "Organization name",
  "title": "Verified role title",
  "start": "2020",
  "end": "present",
  "location": "",
  "summary": "An original summary supported by the cited source.",
  "uncertain": false,
  "sourceIds": [1],
  "access": "free",
  "needsVerification": false
}
```

## Images and media

Leave avatar `src` fields empty for the initials placeholder. Any nonempty avatar `caption` also needs `sourceIds`, including captions shown on initials artwork. To add a real photo, first establish a clear reuse license or owner permission. Store the file in `public/images/`, use a path such as `/images/person-name.jpg`, and record descriptive `alt`, `credit` naming its creator, `license`, and the license/source page in `sourceUrl`. An official portrait being publicly accessible does not itself grant reuse rights. Do not hotlink news or social-media photos. The build rejects nonlocal image paths and missing licensing metadata; a human editor must verify the permission itself.

Use verified direct URLs for interviews and legal publisher/retailer/open-access links for publications. Set `embeddable: true` only for YouTube or Vimeo content; embed through the official player, otherwise link out. Never use unofficial PDF mirrors.

## Scope and corrections

Cover only public figures and their documented professional lives. Exclude non-public family members, addresses, health, religion, race/ethnicity, body measurements, personality types, and other irrelevant personal details. Do not infer sensitive information. Update affected claims and sources when correcting an error, and advance `lastUpdated` to the date of that editorial review.

The `locale` field is reserved for future language routes; the current site displays English. Keep translations as deliberate editorial work with the same citation standards. `access: "premium"` is a future extension point: premium blocks are currently excluded entirely, and there is no payment or account system.

Schema checks detect missing IDs, missing citations, malformed dates/URLs, draft/publication mistakes, quote lengths, and image metadata. They cannot prove a source is true, that a link remains available, or that a claim is fairly paraphrased. Those are editorial checks.
