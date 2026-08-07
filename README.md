# Mortal Journey — Discord Bot

A professional Discord **server management + community interaction + progression** bot built with **Node.js**, **TypeScript**, and **discord.js v14**.

Designed for moderation, role management, automated activities, quests, achievements, member progression, and future MMORPG / cultivation-themed systems.

---

## Features

| Domain | Capabilities |
|--------|-------------|
| **Moderation** | warn, timeout, mute, kick, ban, auto-mod foundation, permission & hierarchy checks |
| **Community** | leveling/profile, achievements, quests, daily rewards, activity tracking, reaction roles, onboarding |
| **Interactions** | slash commands, buttons, select menus, modals, reactions, message triggers |
| **Architecture** | service/repository pattern, JSON storage with MongoDB migration path |

---

## Project Structure

```
MortalJourney/
├── data/                          # JSON storage (never accessed directly by commands/events)
│   ├── users.json
│   ├── guilds.json
│   ├── achievements.json
│   ├── tasks.json
│   ├── warnings.json
│   ├── roles.json
│   └── config.json
├── src/
│   ├── commands/
│   │   ├── moderation/            # warn, ban, kick, etc.
│   │   ├── utility/               # ping, avatar, server
│   │   ├── community/             # profile, task
│   │   ├── cultivation/           # future cultivation systems
│   │   └── admin/                 # server setup commands
│   ├── events/                    # ready, interactionCreate, guildMemberAdd, messageCreate
│   ├── handlers/                  # dynamic command/event/interaction loaders
│   ├── services/                  # business logic layer
│   ├── repositories/              # storage abstraction layer
│   ├── storage/                   # JSON storage manager
│   ├── interactions/              # button/select/modal handlers
│   ├── automations/               # message triggers
│   ├── schedulers/                # scheduled jobs foundation
│   ├── utils/                     # logger, embeds, cooldowns, permissions
│   ├── config/                    # env + client config
│   ├── types/                     # shared TypeScript types
│   ├── index.ts                   # bot entry point
│   └── deploy-commands.ts         # slash command deployment
├── .env.example
├── eslint.config.mjs
├── .prettierrc
├── tsconfig.json
└── package.json
```

---

## Installation

### Prerequisites

- **Node.js 18+**
- A [Discord Application](https://discord.com/developers/applications) with a bot token

### Steps

1. **Clone and install dependencies**

```bash
npm install
```

2. **Configure environment**

```bash
cp .env.example .env
```

Edit `.env`:

```env
DISCORD_TOKEN=your_bot_token
CLIENT_ID=your_application_client_id
GUILD_ID=your_test_server_id   # optional, recommended for dev
LOG_LEVEL=info
DATA_DIR=./data
```

3. **Enable Discord intents**

In the [Discord Developer Portal](https://discord.com/developers/applications) → Bot:

- **Server Members Intent**
- **Message Content Intent**

4. **Invite the bot** with permissions: `applications.commands`, Manage Roles, Moderate Members, Kick/Ban Members, Send Messages, Embed Links.

---

## Running Locally

### Development (hot reload)

```bash
npm run dev
```

Uses `ts-node-dev` with path aliases (`@/` → `src/`).

### Deploy slash commands

Register commands before first use:

```bash
npm run deploy
```

- With `GUILD_ID` set → instant guild-scoped commands (best for development)
- Without `GUILD_ID` → global commands (may take up to ~1 hour)

### Production build

```bash
npm run build
npm start
```

`build` compiles TypeScript to `dist/` and resolves path aliases via `tsc-alias`.

### Lint & format

```bash
npm run lint
npm run lint:fix
npm run format
```

---

## Example Commands

| Command | Description |
|---------|-------------|
| `/ping` | Bot latency check |
| `/avatar [user]` | Display user avatar |
| `/server` | Server information |
| `/warn <member> <reason>` | Warn a member (moderators) |
| `/profile [user]` | View progression profile |
| `/task list` | List available quests |
| `/task complete <id>` | Complete a quest |

**Chat triggers:** `!daily`, `!help`

---

## Architecture Overview

```
Command/Event  →  Service  →  Repository  →  Storage Manager  →  JSON files
```

- **Commands/Events** — thin handlers; no direct file I/O
- **Services** — business rules (moderation, XP, quests)
- **Repositories** — CRUD per domain collection
- **Storage** — cached async JSON with debounced writes

### Adding a new slash command

1. Create `src/commands/{category}/mycommand.ts`
2. Export a default `Command` object with `data` and `execute`
3. Run `npm run deploy`

The command loader picks it up automatically — no manual registration.

### Adding a new event

1. Create `src/events/myEvent.ts`
2. Export a default `Event` object

---

## Migrating from JSON to MongoDB

The project is structured so storage can be swapped without rewriting commands or services.

### Step 1 — Implement a MongoDB adapter

Create `src/storage/MongoStorageManager.ts` implementing the same methods as `JsonStorageManager`:

- `getCollection`, `get`, `set`, `delete`, `find`, `replaceDocument`, `flush`

### Step 2 — Swap the singleton

In `src/storage/index.ts`:

```typescript
// export const storage = new JsonStorageManager();
export const storage = new MongoStorageManager(process.env.MONGO_URI!);
```

### Step 3 — Repositories stay unchanged

Repositories only call `storage.*` — no file paths, no `fs` imports.

### Step 4 — Migrate data

Write a one-time script that reads JSON files and `insertMany`s into MongoDB collections matching the same keys:

| JSON file | MongoDB collection |
|-----------|-------------------|
| users.json | users |
| guilds.json | guilds |
| achievements.json | achievements |
| tasks.json | tasks |
| warnings.json | warnings |
| roles.json | roles |
| config.json | config (single document) |

### Step 5 — Optional enhancements

- Replace in-memory cooldown cache with **Redis**
- Add indexes on `{ guildId, userId }` for user/warning queries
- Use MongoDB transactions for multi-document updates

---

## Recommended Next Steps

1. **Admin setup commands** — `/setup welcome`, `/setup autorole`, `/setup reactionrole`
2. **More moderation commands** — `/timeout`, `/kick`, `/ban`, `/warnings`
3. **Cultivation module** — breakthrough stages, meditation timers, spirit stones currency
4. **Leaderboards** — `/leaderboard xp|coins`
5. **Panel commands** — deploy persistent button/select menus for roles and quests
6. **MongoDB** — when user count or write volume grows beyond JSON comfort
7. **Docker** — containerize for VPS/cloud deployment
8. **CI/CD** — GitHub Actions for lint, build, and deploy
9. **Sharding / clustering** — if scaling to very large servers (Redis cooldowns required)

---

## License

ISC
