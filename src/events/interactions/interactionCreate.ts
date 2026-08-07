import { Event } from '@/types';
import { runAutocomplete, runCommand } from '@/handlers/commandExecutor';
import { handleButton, handleSelectMenu, handleModal } from '@/handlers/interactionHandler';
import { safeAsync } from '@/utils/safeAsync';

const event: Event<'interactionCreate'> = {
  name: 'interactionCreate',
  domain: 'interactions',
  async execute(interaction) {
    if (interaction.isChatInputCommand()) {
      await safeAsync('Slash command routing failed', () => runCommand(interaction), {
        command: interaction.commandName,
      });
      return;
    }

    if (interaction.isAutocomplete()) {
      await runAutocomplete(interaction);
      return;
    }

    if (interaction.isButton()) {
      await handleButton(interaction);
      return;
    }

    if (interaction.isStringSelectMenu()) {
      await handleSelectMenu(interaction);
      return;
    }

    if (interaction.isModalSubmit()) {
      await handleModal(interaction);
    }
  },
};

export default event;
