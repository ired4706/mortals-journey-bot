import { readdirSync } from "node:fs";
import { Collection } from "discord.js";
import type { Command } from "../types/command.js";

export async function loadCommands() {
  const commands = new Collection<string, Command>();
  const commandFiles = readdirSync("./src/commands").filter((file) =>
    file.endsWith(".ts"),
  );

  for (const file of commandFiles) {
    if (file === "index.ts") continue;

    const module = await import(`../commands/${file}`);

    const command = Object.values(module)[0] as Command;

    commands.set(command.data.name, command);
    
    if (command.aliases) {
      for (const alias of command.aliases) {
        commands.set(alias, command);
      }
    }
  }

  return commands;
}
