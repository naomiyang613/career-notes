import { z } from "zod";

const text = z.string().trim();
const sourceIds = z.array(z.number().int().positive()).default([]);
const visibility = {
  access: z.enum(["free", "premium"]).default("free"),
  needsVerification: z.boolean().default(false),
};
const cited = { ...visibility, sourceIds };
const webUrl = text.refine((value) => {
  if (!value) return true;
  try { return ["https:", "http:"].includes(new URL(value).protocol); }
  catch { return false; }
}, "Use an absolute HTTP(S) URL, or leave this field empty.");
function isDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(Date.parse(value))
    && new Date(value).toISOString().slice(0, 10) === value;
}
const isoDate = text.refine((value) => !value || isDate(value), "Use a real date in YYYY-MM-DD format.");
const sourceDate = text.refine((value) => !value || /^\d{4}(-(0[1-9]|1[0-2]))?$/.test(value) || isDate(value), "Use YYYY, YYYY-MM, YYYY-MM-DD, or an empty string for an undated source.");
const imageSchema = z.object({
  src: text.default(""), alt: text.default(""), caption: text.default(""),
  credit: text.default(""), author: text.default(""), license: text.default(""),
  sourceUrl: webUrl.default(""), sourceIds,
});
const sourceSchema = z.object({
  id: z.number().int().positive(), title: text.min(1), publisher: text.min(1),
  date: sourceDate.default(""), url: webUrl.refine(Boolean, "A source URL is required."),
  accessed: isoDate.refine(Boolean, "An access date is required."),
});
const profileBaseSchema = z.object({
  slug: text.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase, hyphenated slug."),
  status: z.enum(["draft", "published"]).default("draft"),
  locale: z.enum(["en", "zh-CN"]).default("en"),
  name: text.default(""), currentTitle: text.default(""), currentOrg: text.default(""),
  summary: text.default(""), summarySourceIds: sourceIds, currentRoleSourceIds: sourceIds,
  lastUpdated: isoDate.default(""), industries: z.array(text.min(1)).default([]),
  avatar: z.object({ front: imageSchema, back: imageSchema }).default({
    front: { src: "", alt: "", caption: "", credit: "", author: "", license: "", sourceUrl: "", sourceIds: [] },
    back: { src: "", alt: "", caption: "", credit: "", author: "", license: "", sourceUrl: "", sourceIds: [] },
  }),
  education: z.array(z.object({
    institution: text, degree: text.default(""), field: text.default(""),
    year: z.union([z.number().int(), text]).nullable().default(null), ...cited,
  })).default([]),
  career: z.array(z.object({
    org: text, title: text, start: text.default(""), end: text.default(""),
    location: text.default(""), summary: text, uncertain: z.boolean().default(false), ...cited,
  })).default([]),
  turningPoints: z.array(z.object({ title: text, date: text, summary: text, ...cited })).default([]),
  stories: z.array(z.object({ title: text, body: text, quote: text.default(""), ...cited })).default([]),
  media: z.array(z.object({
    title: text, outlet: text, date: sourceDate.default(""),
    type: z.enum(["video", "podcast", "article", "talk"]), duration: text.default(""),
    url: webUrl, embeddable: z.boolean().default(false), ...cited,
  })).default([]),
  publications: z.array(z.object({
    title: text, year: z.number().int().nullable().default(null), publisher: text,
    freeUrl: webUrl.default(""), purchaseUrl: webUrl.default(""), ...cited,
  })).default([]),
  quickFacts: z.array(z.object({ label: text, value: text, ...cited })).default([]),
  sources: z.array(sourceSchema).default([]),
  // Editorial notes are accepted for drafting but are removed from the public data.
  needsVerification: z.array(z.unknown()).default([]),
});

const blockKeys = ["education", "career", "turningPoints", "stories", "media", "publications", "quickFacts"] as const;
export const isVisible = (block: { needsVerification?: boolean; access?: string }) =>
  !block.needsVerification && block.access !== "premium";

export const profileSchema = profileBaseSchema.superRefine((profile, ctx) => {
  const issue = (path: PropertyKey[], message: string) => ctx.addIssue({ code: "custom", path, message });
  const ids = new Set<number>();
  profile.sources.forEach((source, index) => {
    if (ids.has(source.id)) issue(["sources", index, "id"], "Source IDs must be unique within a profile.");
    ids.add(source.id);
  });
  const checkReferences = (references: number[], path: PropertyKey[], required = false) => {
    if (required && !references.length) issue(path, "Every visible factual claim needs at least one source ID.");
    references.forEach((id, index) => {
      if (!ids.has(id)) issue([...path, index], `Source ${id} does not exist in this profile.`);
    });
  };
  const published = profile.status === "published";
  checkReferences(profile.summarySourceIds, ["summarySourceIds"], published);
  checkReferences(profile.currentRoleSourceIds, ["currentRoleSourceIds"], published);
  for (const key of blockKeys) {
    profile[key].forEach((block, index) => {
      const visible = published && isVisible(block);
      checkReferences(block.sourceIds, [key, index, "sourceIds"], visible);
      if (visible) {
        const requiredFields: Record<string, string[]> = {
          education: ["institution"], career: ["org", "title", "summary"],
          turningPoints: ["title", "date", "summary"], stories: ["title", "body"],
          media: ["title", "outlet", "url"], publications: ["title", "publisher"],
          quickFacts: ["label", "value"],
        };
        for (const field of requiredFields[key]) {
          if (!(block as Record<string, unknown>)[field]) issue([key, index, field], "This visible field cannot be empty.");
        }
      }
    });
  }
  for (const side of ["front", "back"] as const) {
    const image = profile.avatar[side];
    checkReferences(image.sourceIds, ["avatar", side, "sourceIds"], published && Boolean(image.caption));
    if (image.src) {
      if (!image.src.startsWith("/") || image.src.startsWith("//")) issue(["avatar", side, "src"], "Store licensed images locally under public/ and use a root-relative path.");
      for (const field of ["alt", "credit", "license", "sourceUrl"] as const) {
        if (!image[field]) issue(["avatar", side, field], "Images require descriptive alt text and complete licensing provenance.");
      }
    }
  }
  if (!published) return;
  for (const field of ["name", "currentTitle", "currentOrg", "summary", "lastUpdated"] as const) {
    if (!profile[field]) issue([field], "Published profiles require this field.");
  }
  if (!profile.industries.length) issue(["industries"], "Choose at least one professional category.");
  if (!profile.career.filter(isVisible).length) issue(["career"], "Published profiles require a sourced career timeline.");
  const turningPoints = profile.turningPoints.filter(isVisible);
  if (turningPoints.length < 3 || turningPoints.length > 8) issue(["turningPoints"], "Published profiles require 3–8 visible turning points.");
  profile.turningPoints.forEach((point, index) => {
    if (!isVisible(point)) return;
    const count = point.summary.split(/\s+/).filter(Boolean).length;
    if (count < 80 || count > 150) issue(["turningPoints", index, "summary"], `Use 80–150 words per turning point (currently ${count}).`);
  });
  profile.stories.forEach((story, index) => {
    if (isVisible(story) && story.quote.split(/\s+/).filter(Boolean).length >= 25) issue(["stories", index, "quote"], "Direct quotes must contain fewer than 25 words.");
  });
  profile.publications.forEach((publication, index) => {
    if (isVisible(publication) && !publication.freeUrl && !publication.purchaseUrl) issue(["publications", index], "A publication needs a verified legal free link or purchase link.");
  });
  profile.media.forEach((media, index) => {
    if (!isVisible(media) || !media.embeddable || !media.url) return;
    const host = new URL(media.url).hostname;
    if (!["youtube.com", "www.youtube.com", "youtu.be", "vimeo.com", "www.vimeo.com"].includes(host)) issue(["media", index, "embeddable"], "Only YouTube and Vimeo official players may be embedded.");
  });
});

export type Profile = z.infer<typeof profileSchema>;

/** The only data shape passed to pages, client components, search, and metadata. */
export function publicProfile(input: Profile): Profile | undefined {
  if (input.status !== "published") return undefined;
  const profile = structuredClone(input);
  profile.needsVerification = [];
  for (const key of blockKeys) {
    // All arrays retain their individual element types after the shared visibility filter.
    (profile as unknown as Record<string, unknown>)[key] = profile[key].filter(isVisible);
  }
  const used = new Set([...profile.summarySourceIds, ...profile.currentRoleSourceIds]);
  for (const key of blockKeys) for (const block of profile[key]) for (const id of block.sourceIds) used.add(id);
  for (const side of ["front", "back"] as const) for (const id of profile.avatar[side].sourceIds) used.add(id);
  profile.sources = profile.sources.filter((source) => used.has(source.id));
  return profile;
}
