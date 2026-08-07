import { readFile, writeFile } from "node:fs/promises";

const FILE = "./src/data/tempVoiceRooms.json";

export async function getTempRooms() {
  const data = await readFile(FILE, "utf-8");
  return JSON.parse(data);
}

export async function saveTempRooms(rooms: unknown[]) {
  await writeFile(FILE, JSON.stringify(rooms, null, 2));
}
