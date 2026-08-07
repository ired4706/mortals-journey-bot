import { db } from "./database.js";

await db.exec(`
  CREATE TABLE IF NOT EXISTS user_profiles (
    guild_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    message_count INTEGER DEFAULT 0,
    exp INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    spirit_stones INTEGER DEFAULT 0,
    last_exp_at INTEGER DEFAULT 0,

    PRIMARY KEY (guild_id, user_id)
  )
`);

await db.exec(`
  CREATE TABLE IF NOT EXISTS warnings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    moderator_id TEXT NOT NULL,
    reason TEXT NOT NULL,
    created_at INTEGER NOT NULL
  )
`);

await db.exec(`
  CREATE TABLE IF NOT EXISTS temp_voice_rooms (
    channel_id TEXT PRIMARY KEY,
    guild_id TEXT NOT NULL,
    owner_id TEXT NOT NULL
  )
`);

console.log("SQLite migrations loaded.");
