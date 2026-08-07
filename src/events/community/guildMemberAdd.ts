import { Event } from '@/types';
import { onboardingService } from '@/services';
import { logger } from '@/utils';

const event: Event<'guildMemberAdd'> = {
  name: 'guildMemberAdd',
  domain: 'community',
  async execute(member) {
    try {
      await onboardingService.handleMemberJoin(member);
    } catch (error) {
      logger.error(`Onboarding failed for ${member.user.tag}`, { guildId: member.guild.id }, error);
    }
  },
};

export default event;
