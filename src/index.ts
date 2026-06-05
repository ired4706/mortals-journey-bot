import "dotenv/config";
import { Client, GatewayIntentBits, Events } from "discord.js";
import { loadCommands } from "./utils/loadCommands.js";
import { createInteractionEvent } from "./events/interactionCreate.js";
import { createMessageCreateEvent } from "./events/messageCreate.js";
import { createGuildMemberUpdateEvent } from "./events/guildMemberUpdate.js";
import { logger } from "./utils/logger.js";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

const commands = await loadCommands();

const interactionCreateEvent = createInteractionEvent(commands);
const messageCreateEvent = createMessageCreateEvent();
const guildMemberUpdateEvent = createGuildMemberUpdateEvent();

client.once("clientReady", (client) => {
  logger.info(`Logged in as ${client.user?.tag}`);
});

client.on(Events.InteractionCreate, interactionCreateEvent.execute);
client.on(Events.MessageCreate, messageCreateEvent.execute);
client.on(Events.GuildMemberUpdate, guildMemberUpdateEvent.execute);

client.login(process.env.DISCORD_TOKEN);

process.on("unhandledRejection", (error) => {
  logger.error("Unhandled rejection", error);
});

process.on("uncaughtException", (error) => {
  logger.error("Uncaught exception", error);
});
