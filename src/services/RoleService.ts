import { GuildMember } from 'discord.js';
import { guildService } from '@/services/GuildService';
import { roleRepository } from '@/repositories/RoleRepository';
import { RoleConfig } from '@/types';
import { PermissionChecker } from '@/utils';

export class RoleService {
  async getOrCreateConfig(guildId: string): Promise<RoleConfig> {
    const existing = await roleRepository.findByGuildId(guildId);
    if (existing) return existing;

    const config: RoleConfig = {
      guildId,
      autoRoles: [],
      reactionRoles: [],
    };
    return roleRepository.save(guildId, config);
  }

  /** Assign configured auto-roles to a new member */
  async applyAutoRoles(member: GuildMember): Promise<string[]> {
    const settings = await guildService.getOrCreate(member.guild.id);
    const assigned: string[] = [];

    for (const roleId of settings.autoRoleIds) {
      const role = member.guild.roles.cache.get(roleId);
      if (!role) continue;
      if (!PermissionChecker.canAssignRole(member.guild.members.me!, role)) continue;

      await member.roles.add(role, 'Auto-role on join').catch(() => {});
      assigned.push(role.name);
    }

    return assigned;
  }

  async toggleReactionRole(
    member: GuildMember,
    roleId: string,
    add: boolean,
  ): Promise<boolean> {
    const role = member.guild.roles.cache.get(roleId);
    if (!role) return false;
    if (!PermissionChecker.canAssignRole(member.guild.members.me!, role)) return false;

    if (add) {
      await member.roles.add(role, 'Reaction role');
    } else {
      await member.roles.remove(role, 'Reaction role removed');
    }
    return true;
  }
}

export const roleService = new RoleService();
