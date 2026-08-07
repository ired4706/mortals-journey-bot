import {
  Interaction,
  InteractionEditReplyOptions,
  InteractionReplyOptions,
  MessageFlags,
} from 'discord.js';

/**
 * Normalizes interaction replies — handles deferred vs immediate responses.
 */
export class InteractionHelper {
  static async reply(
    interaction: Interaction,
    options: InteractionReplyOptions,
    ephemeral = false,
  ): Promise<void> {
    if (!interaction.isRepliable()) return;

    if (interaction.deferred || interaction.replied) {
      const { content, embeds, components, files, allowedMentions } = options;
      const editPayload: InteractionEditReplyOptions = {
        content,
        embeds,
        components,
        files,
        allowedMentions,
      };
      await interaction.editReply(editPayload);
      return;
    }

    await interaction.reply({
      ...options,
      flags: ephemeral ? MessageFlags.Ephemeral : options.flags,
    });
  }

  static async defer(
    interaction: Interaction,
    ephemeral = false,
  ): Promise<void> {
    if (!interaction.isRepliable() || interaction.deferred || interaction.replied) return;
    await interaction.deferReply({ flags: ephemeral ? MessageFlags.Ephemeral : undefined });
  }

  static async success(
    interaction: Interaction,
    title: string,
    description?: string,
    ephemeral = false,
  ): Promise<void> {
    const { EmbedFactory } = await import('@/utils/embedBuilder');
    await this.reply(interaction, { embeds: [EmbedFactory.success(title, description)] }, ephemeral);
  }
}
