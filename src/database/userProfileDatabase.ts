import { readFile, writeFile } from "node:fs/promises";

const PROFILE_FILE = "./src/data/userProfiles.json";

export async function getProfiles() {
  const data = await readFile(PROFILE_FILE, "utf-8");

  return JSON.parse(data);
}

export async function saveProfiles(profiles: unknown[]) {
  await writeFile(PROFILE_FILE, JSON.stringify(profiles, null, 2));
}
