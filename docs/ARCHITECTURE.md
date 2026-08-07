# Mortal's Journey — Foundation Architecture

This document describes the Priority 1 architecture refactor. Existing commands, deployment, and JSON storage remain compatible.

## Updated Folder Structure

```
src/
├── commands/              # Slash commands by category (unchanged layout)
│   ├── utility/
│   ├── moderation/
│   └── community/
├── events/                # Domain-organized Discord events
│   ├── client/            # Bot lifecycle (ready)
│   ├── interactions/      # interactionCreate router
│   ├── community/         # guildMemberAdd, onboarding
│   ├── automations/       # messageCreate, triggers
│   ├── tracking/          # messageReactionAdd, activity
│   └── moderation/        # (reserved for future mod events)
├── interactions/          # Component handlers (auto-loaded)
│   ├── buttons/
│   ├── selectMenus/
│   ├── modals/
│   └── builders.ts        # UI row helpers
├── handlers/
│   ├── commandHandler.ts  # Loads commands + hot reload
│   ├── commandExecutor.ts # Permission/cooldown gate + execute
│   ├── eventHandler.ts    # Recursive event loader
│   └── interactionHandler.ts
├── services/              # Business logic (unchanged)
├── repositories/          # Storage abstraction (unchanged)
└── utils/                 # Logger, permissions, errors, loaders
```

## Architectural Decisions

| Decision | Why |
|----------|-----|
| **commandExecutor** centralizes validation | Commands only contain business logic; cooldowns/permissions/guild checks stay DRY |
| **Domain event folders** | Scales to dozens of events without a flat directory |
| **Dynamic interaction loading** | Add a button handler = drop a file in `interactions/buttons/` |
| **Hot reload via require cache** | ts-node-dev restarts on save; cache clear supports in-process reload helpers |
| **Structured logger** | JSON context on each line — easy to grep and later ship to a log aggregator |
| **JSON storage unchanged** | Repositories/services untouched — database migration path preserved |

## Command Format (New)

```typescript
import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { defineCommand } from '@/types';

export default defineCommand({
  category: 'moderation',       // optional — inferred from folder name
  guildOnly: true,              // block DMs
  ownerOnly: false,             // restrict to BOT_OWNER_IDS
  cooldown: 5,                  // seconds
  permissions: [PermissionFlagsBits.ModerateMembers],
  botPermissions: [PermissionFlagsBits.ModerateMembers],
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Warn a member'),

  async execute(interaction) {
    // Business logic only — no manual permission/cooldown checks
  },
});
```

### Migrating an Old Command

**Before:**
```typescript
const command: Command = {
  data: new SlashCommandBuilder()...,
  userPermissions: [PermissionFlagsBits.ModerateMembers],
  async execute(interaction) {
    if (!interaction.guild) {
      await interaction.reply({ content: '...', ephemeral: true });
      return;
    }
    try { ... } catch (e) { handleCommandError(...) }
  },
};
export default command;
```

**After:**
```typescript
export default defineCommand({
  category: 'moderation',
  guildOnly: true,
  permissions: [PermissionFlagsBits.ModerateMembers],
  data: new SlashCommandBuilder()...,
  async execute(interaction) {
    // throw BotError for user-facing failures — executor handles replies
  },
});
```

Remove manual `guild` checks when `guildOnly: true`. Remove try/catch wrappers — `commandExecutor` catches and replies.

## Event Format (New)

Events live in domain subfolders. The loader walks recursively.

```typescript
import { Event } from '@/types';

const event: Event<'guildMemberAdd'> = {
  name: 'guildMemberAdd',
  domain: 'community',   // optional — inferred from folder
  async execute(member) {
    // ...
  },
};

export default event;
```

### Event Migration Map

| Old path | New path |
|----------|----------|
| `events/ready.ts` | `events/client/ready.ts` |
| `events/interactionCreate.ts` | `events/interactions/interactionCreate.ts` |
| `events/guildMemberAdd.ts` | `events/community/guildMemberAdd.ts` |
| `events/messageCreate.ts` | `events/automations/messageCreate.ts` |
| `events/messageReactionAdd.ts` | `events/tracking/messageReactionAdd.ts` |

## Interaction Handler Format (New)

```typescript
import { MessageFlags } from 'discord.js';
import { ButtonHandlerDefinition } from '@/types';

const handler: ButtonHandlerDefinition = {
  customId: 'my_button',           // string or RegExp
  async execute(interaction) {
    await interaction.reply({ content: 'Done!', flags: MessageFlags.Ephemeral });
  },
};

export default handler;
```

Place files in:
- `src/interactions/buttons/`
- `src/interactions/selectMenus/`
- `src/interactions/modals/`

No manual registration required — loaded at startup via `loadInteractions()`.

## Permission Utilities

```typescript
import { PermissionChecker, isBotOwner } from '@/utils';

PermissionChecker.hasPermissions(member, [PermissionFlagsBits.BanMembers]);
PermissionChecker.isOwner(userId, config.ownerIds);
PermissionChecker.checkRoleHierarchy(moderator, target);
PermissionChecker.resolveMember(guild, interaction.member, userId);
```

Set `BOT_OWNER_IDS=123456789,987654321` in `.env` for owner-only commands.

## Error Handling

- **`BotError`** — expected failures with optional user-facing message
- **`runCommand`** — wraps execution with logging + user reply
- **`handleUnknownInteraction`** — safe reply when no button/select/modal handler matches
- **`safeAsync`** — for events that should log but not crash the process

## Dev Workflow (Unchanged)

```bash
npm run dev      # ts-node-dev hot reload
npm run deploy   # register slash commands
npm run build    # compile to dist/
npm start        # production
```

## What Was NOT Changed

- JSON storage layer and repositories
- Service business logic (moderation, users, tasks)
- Slash command deployment flow
- Existing command names and behavior
