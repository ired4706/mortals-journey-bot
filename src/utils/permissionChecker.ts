import {
  GuildMember,
  PermissionFlagsBits,
  PermissionResolvable,
  PermissionsBitField,
  Role,
  User,
} from 'discord.js';

export class PermissionChecker {
  /** Normalize PermissionResolvable values to bigint flags */
  static resolveFlags(permissions: PermissionResolvable[]): bigint[] {
    return permissions.map((perm) =>
      typeof perm === 'bigint'
        ? perm
        : PermissionFlagsBits[perm as keyof typeof PermissionFlagsBits],
    );
  }

  /** Check if member has all required permissions */
  static hasPermissions(member: GuildMember, permissions: PermissionResolvable[] | bigint[]): boolean {
    const flags =
      permissions.length > 0 && typeof permissions[0] === 'bigint'
        ? (permissions as bigint[])
        : this.resolveFlags(permissions as PermissionResolvable[]);

    return flags.every((perm) => member.permissions.has(perm));
  }

  /** True when user ID matches configured bot owner(s) */
  static isOwner(userId: string, ownerIds: string[]): boolean {
    return ownerIds.includes(userId);
  }

  /**
   * Role hierarchy check for moderation actions.
   * Moderator must outrank target; bot must outrank target.
   */
  static checkRoleHierarchy(moderator: GuildMember, target: GuildMember): boolean {
    if (target.id === moderator.guild.ownerId) return false;
    if (moderator.id === moderator.guild.ownerId) return true;

    const bot = moderator.guild.members.me;
    if (!bot) return false;

    return (
      moderator.roles.highest.position > target.roles.highest.position &&
      bot.roles.highest.position > target.roles.highest.position
    );
  }

  /** @deprecated Use checkRoleHierarchy — alias kept for existing services */
  static canModerate(moderator: GuildMember, target: GuildMember): boolean {
    return this.checkRoleHierarchy(moderator, target);
  }

  static canAssignRole(member: GuildMember, role: Role): boolean {
    const me = member.guild.members.me;
    if (!me?.permissions.has(PermissionFlagsBits.ManageRoles)) return false;
    return me.roles.highest.position > role.position;
  }

  static moderationPermissions(): bigint[] {
    return [PermissionFlagsBits.ModerateMembers, PermissionFlagsBits.KickMembers];
  }

  static formatMissing(member: GuildMember, permissions: PermissionResolvable[] | bigint[]): string {
    const flags =
      permissions.length > 0 && typeof permissions[0] === 'bigint'
        ? (permissions as bigint[])
        : this.resolveFlags(permissions as PermissionResolvable[]);

    const missing = new PermissionsBitField(flags.filter((p) => !member.permissions.has(p)));
    return missing.toArray().join(', ') || 'none';
  }

  /** Resolve a guild member from an interaction member payload */
  static async resolveMember(
    guild: import('discord.js').Guild,
    member: GuildMember | import('discord.js').APIInteractionGuildMember | null,
    userId: string,
  ): Promise<GuildMember> {
    if (member instanceof GuildMember) return member;
    return guild.members.fetch(userId);
  }
}

/** Convenience for checking owner against a User object */
export function isBotOwner(user: User, ownerIds: string[]): boolean {
  return PermissionChecker.isOwner(user.id, ownerIds);
}
