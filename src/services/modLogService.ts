import { EmbedBuilder, TextChannel } from "discord.js";
import type { Client } from "discord.js";

interface SendLogInput {
  client: Client;
  channelId: string;
  title: string;
  description: string;
}

export async function sendLog({
  client,
  channelId,
  title,
  description,
}: SendLogInput) {
  const channel = await client.channels.fetch(channelId);

  if (!channel) {
    return;
  }

  if (!(channel instanceof TextChannel)) {
    return;
  }

  const embed = new EmbedBuilder()
    .setTitle(title)
    .setDescription(description)
    .setTimestamp();

  await channel.send({
    embeds: [embed],
  });
}
