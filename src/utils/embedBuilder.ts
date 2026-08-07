import {
  EmbedBuilder,
  ColorResolvable,
  User,
  Guild,
  GuildMember,
  APIEmbedField,
} from 'discord.js';

const BRAND_COLOR = 0x5865f2;
const SUCCESS_COLOR = 0x57f287;
const ERROR_COLOR = 0xed4245;
const WARN_COLOR = 0xfee75c;

export class EmbedFactory {
  static base(title: string, color: ColorResolvable = BRAND_COLOR): EmbedBuilder {
    return new EmbedBuilder()
      .setColor(color)
      .setTitle(title)
      .setTimestamp();
  }

  static success(title: string, description?: string): EmbedBuilder {
    const embed = this.base(title, SUCCESS_COLOR);
    if (description) embed.setDescription(description);
    return embed;
  }

  static error(title: string, description?: string): EmbedBuilder {
    const embed = this.base(title, ERROR_COLOR);
    if (description) embed.setDescription(description);
    return embed;
  }

  static warn(title: string, description?: string): EmbedBuilder {
    const embed = this.base(title, WARN_COLOR);
    if (description) embed.setDescription(description);
    return embed;
  }

  static info(title: string, description?: string): EmbedBuilder {
    const embed = this.base(title, BRAND_COLOR);
    if (description) embed.setDescription(description);
    return embed;
  }

  static userProfile(user: User, fields: APIEmbedField[]): EmbedBuilder {
    return this.base(`${user.username}'s Profile`)
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .addFields(fields)
      .setFooter({ text: `User ID: ${user.id}` });
  }

  static serverInfo(guild: Guild, fields: APIEmbedField[]): EmbedBuilder {
    return this.base(guild.name)
      .setThumbnail(guild.iconURL({ size: 256 }) ?? null)
      .addFields(fields);
  }

  static moderationAction(
    action: string,
    target: User | GuildMember,
    moderator: User,
    reason: string,
  ): EmbedBuilder {
    const targetUser = 'user' in target ? target.user : target;
    return this.warn(`Member ${action}`)
      .addFields(
        { name: 'Member', value: `${targetUser.tag} (${targetUser.id})`, inline: true },
        { name: 'Moderator', value: `${moderator.tag}`, inline: true },
        { name: 'Reason', value: reason || 'No reason provided' },
      );
  }
}
