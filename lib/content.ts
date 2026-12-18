import fs from "node:fs";
import path from "node:path";
import { profileSchema, publicProfile, type Profile } from "./schema";

export type { Profile } from "./schema";
export const contentDirectory = path.join(process.cwd(), "content", "people");

/** Parse every JSON file, including draft templates. Invalid data fails the build. */
export function validateContentDirectory(directory = contentDirectory): Profile[] {
  const profiles: Profile[] = [];
  const seen = new Set<string>();
  for (const filename of fs.readdirSync(directory).filter((name) => name.endsWith(".json")).sort()) {
    let input: unknown;
    try { input = JSON.parse(fs.readFileSync(path.join(directory, filename), "utf8")); }
    catch (error) { throw new Error(`${filename}: invalid JSON. ${String(error)}`); }
    const result = profileSchema.safeParse(input);
    if (!result.success) {
      throw new Error(`${filename}: content validation failed\n${result.error.issues.map((issue) => `  ${issue.path.join(".")}: ${issue.message}`).join("\n")}`);
    }
    const profile = result.data;
    if (filename.startsWith("_")) {
      if (profile.status !== "draft") throw new Error(`${filename}: underscore-prefixed templates must remain drafts.`);
      continue;
    }
    if (filename !== `${profile.slug}.json`) throw new Error(`${filename}: filename must match slug "${profile.slug}".`);
    const key = `${profile.locale}:${profile.slug}`;
    if (seen.has(key)) throw new Error(`${filename}: duplicate profile slug and locale.`);
    seen.add(key);
    profiles.push(profile);
  }
  return profiles;
}

export function getProfiles(locale: Profile["locale"] = "en", directory = contentDirectory): Profile[] {
  return validateContentDirectory(directory)
    .filter((profile) => profile.locale === locale)
    .map(publicProfile)
    .filter((profile): profile is Profile => Boolean(profile));
}

export function getProfile(slug: string, locale: Profile["locale"] = "en"): Profile | undefined {
  return getProfiles(locale).find((profile) => profile.slug === slug);
}
