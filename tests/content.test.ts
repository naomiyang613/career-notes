import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { getProfiles } from "../lib/content";
import { profileSchema, publicProfile } from "../lib/schema";

function fixture() {
  return {
    slug: "example-person", status: "published", locale: "en", name: "Example Person",
    currentTitle: "Researcher", currentOrg: "Example Organization", summary: "An example profile used only in tests.",
    summarySourceIds: [1], currentRoleSourceIds: [1], lastUpdated: "2026-12-18", industries: ["Research"],
    career: [{ org: "Example Organization", title: "Researcher", start: "2020", end: "present", summary: "A fixture role.", sourceIds: [1] }],
    turningPoints: Array.from({ length: 3 }, (_, index) => ({
      title: `Fixture moment ${index}`, date: "2020", summary: Array(80).fill("fixture").join(" "), sourceIds: [1],
    })),
    sources: [
      { id: 1, title: "Fixture source", publisher: "Example", date: "2020", url: "https://example.com/verified", accessed: "2026-12-18" },
      { id: 2, title: "Unpublished source", publisher: "Example", date: "", url: "https://example.com/unpublished", accessed: "2026-12-18" },
    ],
  };
}

test("missing source IDs fail validation, including references in hidden blocks", () => {
  const input = { ...fixture(), stories: [{ title: "Hidden", body: "Unverified", needsVerification: true, sourceIds: [999] }] };
  const result = profileSchema.safeParse(input);
  assert.equal(result.success, false);
  if (!result.success) assert.match(result.error.message, /Source 999 does not exist/);
});

test("visible uncited claims cannot be published", () => {
  const input = fixture();
  input.summarySourceIds = [];
  assert.equal(profileSchema.safeParse(input).success, false);
});

test("public data removes verification notes, blocked content, premium content, and unused citations", () => {
  const input = profileSchema.parse({
    ...fixture(), needsVerification: [{ privateResearchNote: "Do not leak this note" }],
    stories: [
      { title: "Public story", body: "Public text", sourceIds: [1] },
      { title: "Unverified story", body: "Hidden text", needsVerification: true, sourceIds: [2] },
      { title: "Premium story", body: "Restricted text", access: "premium", sourceIds: [2] },
    ],
  });
  const output = publicProfile(input)!;
  assert.equal(output.stories.length, 1);
  assert.deepEqual(output.sources.map((source) => source.id), [1]);
  assert.deepEqual(output.needsVerification, []);
  assert.doesNotMatch(JSON.stringify(output), /privateResearchNote|Hidden text|Restricted text|unpublished/);
  assert.equal(input.stories.length, 3, "sanitizing must not mutate the source data");
});

test("drafts and empty templates stay out of generated profile listings", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "career-notes-content-"));
  try {
    writeFileSync(path.join(directory, "example-person.json"), JSON.stringify(fixture()));
    writeFileSync(path.join(directory, "draft-person.json"), JSON.stringify({ slug: "draft-person", name: "Private draft", status: "draft" }));
    writeFileSync(path.join(directory, "_template.json"), JSON.stringify({ slug: "new-profile", status: "draft" }));
    assert.deepEqual(getProfiles("en", directory).map((profile) => profile.slug), ["example-person"]);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

test("images need licensing provenance and cannot hotlink remote photographs", () => {
  const input = { ...fixture(), avatar: { front: { src: "https://example.com/unlicensed.jpg" }, back: {} } };
  const result = profileSchema.safeParse(input);
  assert.equal(result.success, false);
  if (!result.success) assert.match(result.error.message, /Store licensed images locally|licensing provenance/);
});

test("factual avatar captions require a citation even with initials artwork", () => {
  const input = { ...fixture(), avatar: { front: {}, back: { caption: "A career with Example Organization." } } };
  assert.equal(profileSchema.safeParse(input).success, false);
  assert.equal(profileSchema.safeParse({ ...input, avatar: { front: {}, back: { ...input.avatar.back, sourceIds: [1] } } }).success, true);
});
