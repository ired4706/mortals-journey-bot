import "dotenv/config";
import { REST, Routes } from "discord.js";
import { loadCommands } from "./utils/loadCommands.js";

const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN!);

async function deployCommands() {
  try {
    const commands = await loadCommands();

    await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID!, process.env.GUILD_ID!), {
      body: commands.map((command) => command.data.toJSON()),
    });
  } catch (error) {
    console.error(error);
  }
}

deployCommands();
