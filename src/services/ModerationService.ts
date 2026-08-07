import { GuildMember, User, TextChannel, PermissionFlagsBits, Client } from 'discord.js';
import { warningRepository } from '@/repositories/WarningRepository';
import { configRepository } from '@/repositories/ConfigRepository';
import { guildService } from '@/services/GuildService';
import { PermissionChecker, BotError, generateId } from '@/utils';
import { Warning } from '@/types';

export class ModerationService {
  private client: Client | null = null;

  setClient(client: Client): void {
    this.client = client;
  }
  async warn(
    target: GuildMember,
    moderator: GuildMember,
    reason: string,
  ): Promise<{ warning: Warning; totalWarnings: number }> {
    if (!PermissionChecker.canModerate(moderator, target)) {
      throw new BotError('Cannot warn this member', 'You cannot warn this member due to role hierarchy.');
    }

    const warning: Warning = {
      id: generateId('warn'),
      guildId: target.guild.id,
      userId: target.id,
      moderatorId: moderator.id,
      reason,
      createdAt: new Date().toISOString(),
    };

    await warningRepository.save(warning.id, warning);
    const totalWarnings = await warningRepository.countByUser(target.guild.id, target.id);

    const config = await configRepository.get();
    if (totalWarnings >= config.maxWarningsBeforeAction) {
      await this.timeout(target, moderator.user, 'Automatic timeout: max warnings reached', 60 * 60);
    }

    return { warning, totalWarnings };
  }

  async timeout(
    target: GuildMember,
    moderator: User,
    reason: string,
    durationSeconds: number,
  ): Promise<void> {
    const modMember = await target.guild.members.fetch(moderator.id).catch(() => null);
    if (modMember && !PermissionChecker.canModerate(modMember, target)) {
      throw new BotError('Cannot timeout member', 'You cannot timeout this member due to role hierarchy.');
    }

    if (!target.moderatable) {
      throw new BotError('Cannot timeout member', 'I cannot timeout this member.');
    }

    await target.timeout(durationSeconds * 1000, `${reason} | by ${moderator.tag}`);
    await this.logAction(target.guild.id, `⏱️ **${target.user.tag}** timed out for ${durationSeconds}s — ${reason}`);
  }

  async mute(target: GuildMember, moderator: User, reason: string): Promise<void> {
    const settings = await guildService.getOrCreate(target.guild.id);
    if (!settings.muteRoleId) {
      throw new BotError('Mute role not configured', 'Mute role is not configured for this server.');
    }

    const muteRole = target.guild.roles.cache.get(settings.muteRoleId);
    if (!muteRole) {
      throw new BotError('Mute role missing', 'Configured mute role no longer exists.');
    }

    if (!PermissionChecker.canAssignRole(target.guild.members.me!, muteRole)) {
      throw new BotError('Cannot assign mute role', 'I cannot assign the mute role due to hierarchy.');
    }

    await target.roles.add(muteRole, `${reason} | by ${moderator.tag}`);
    await this.logAction(target.guild.id, `🔇 **${target.user.tag}** muted — ${reason}`);
  }

  async kick(target: GuildMember, moderator: User, reason: string): Promise<void> {
    const modMember = await target.guild.members.fetch(moderator.id).catch(() => null);
    if (modMember && !PermissionChecker.canModerate(modMember, target)) {
      throw new BotError('Cannot kick member', 'You cannot kick this member due to role hierarchy.');
    }

    if (!target.kickable) {
      throw new BotError('Cannot kick member', 'I cannot kick this member.');
    }

    await target.kick(`${reason} | by ${moderator.tag}`);
    await this.logAction(target.guild.id, `👢 **${target.user.tag}** kicked — ${reason}`);
  }

  async ban(target: GuildMember, moderator: User, reason: string, deleteDays = 0): Promise<void> {
    const modMember = await target.guild.members.fetch(moderator.id).catch(() => null);
    if (modMember && !PermissionChecker.canModerate(modMember, target)) {
      throw new BotError('Cannot ban member', 'You cannot ban this member due to role hierarchy.');
    }

    if (!target.bannable) {
      throw new BotError('Cannot ban member', 'I cannot ban this member.');
    }

    await target.ban({ deleteMessageSeconds: deleteDays * 86400, reason: `${reason} | by ${moderator.tag}` });
    await this.logAction(target.guild.id, `🔨 **${target.user.tag}** banned — ${reason}`);
  }

  async getWarnings(guildId: string, userId: string): Promise<Warning[]> {
    return warningRepository.findByUser(guildId, userId);
  }

  private async logAction(guildId: string, content: string): Promise<void> {
    const settings = await guildService.getOrCreate(guildId);
    if (!settings.logChannelId || !this.client) return;

    const guild = this.client.guilds.cache.get(guildId);
    if (!guild) return;

    const channel = guild.channels.cache.get(settings.logChannelId);
    if (channel?.isTextBased() && channel.permissionsFor(guild.members.me!)?.has(PermissionFlagsBits.SendMessages)) {
      await (channel as TextChannel).send(content).catch(() => {});
    }
  }
}

export const moderationService = new ModerationService();
