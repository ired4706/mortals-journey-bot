import "dotenv/config";
import { REST, Routes } from "discord.js";
import { loadCommands } from "./utils/loadCommands.js";

const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN!);

async function deployCommands() {
  try {
    const commands = await loadCommands();
    
    const uniqueCommands = new Map();

    for (const command of commands.values()) {
      uniqueCommands.set(command.data.name, command);
    }

    const commandData = [];

    for (const command of uniqueCommands.values()) {
      const baseCommand = command.data.toJSON();

      commandData.push(baseCommand);

      if (command.aliases) {
        for (const alias of command.aliases) {
          commandData.push({
            ...baseCommand,

            name: alias,
          });
        }
      }
    }

    await rest.put(
      Routes.applicationGuildCommands(
        process.env.CLIENT_ID!,
        process.env.GUILD_ID!,
      ),
      {
        body: commandData,
      },
    );
  } catch (error) {
    console.error(error);
  }
}

deployCommands();
