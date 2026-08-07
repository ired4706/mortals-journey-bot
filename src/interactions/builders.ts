import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
} from 'discord.js';

/** Build a role select menu row for panels */
export function buildRoleSelectMenu(
  customId: string,
  roles: { label: string; value: string }[],
): ActionRowBuilder<StringSelectMenuBuilder> {
  return new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId(customId)
      .setPlaceholder('Choose your role')
      .addOptions(roles.map((r) => ({ label: r.label, value: r.value }))),
  );
}

/** Build a sample profile refresh button row */
export function buildProfileButtonRow(): ActionRowBuilder<ButtonBuilder> {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId('profile_refresh')
      .setLabel('Refresh Profile')
      .setStyle(ButtonStyle.Primary),
  );
}
