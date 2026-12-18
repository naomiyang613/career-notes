import { validateContentDirectory } from "../lib/content";

try {
  const profiles = validateContentDirectory();
  const published = profiles.filter((profile) => profile.status === "published").length;
  console.log(`Content valid: ${published} published profile(s), ${profiles.length - published} draft(s). Templates checked separately.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
