import { ChannelType } from "discord.js";
import type { VoiceState } from "discord.js";
import { TEMP_VOICE_CONFIG } from "../config/tempVoice.js";
import { getTempRooms, saveTempRooms } from "../database/tempVoiceDatabase.js";

export function createVoiceStateUpdateEvent() {
  return {
    async execute(oldState: VoiceState, newState: VoiceState) {
      const member = newState.member;

      if (!member) {
        return;
      }

      // Create temp room
      if (newState.channelId === TEMP_VOICE_CONFIG.createChannelId) {
        const channel = await newState.guild.channels.create({
          name: `💨｜${member.displayName} Thính Phòng`,
          type: ChannelType.GuildVoice,

          parent: TEMP_VOICE_CONFIG.categoryId,
        });

        await member.voice.setChannel(channel);

        const rooms = await getTempRooms();

        rooms.push({
          ownerId: member.id,
          channelId: channel.id,
        });

        await saveTempRooms(rooms);
      }

      // Delete empty room
      if (oldState.channelId) {
        const rooms = await getTempRooms();

        const room = rooms.find(
          (room: any) => room.channelId === oldState.channelId,
        );

        if (!room) {
          return;
        }

        const channel = oldState.channel;

        if (channel && channel.members.size === 0) {
          await channel.delete();

          const updatedRooms = rooms.filter(
            (room: any) => room.channelId !== oldState.channelId,
          );

          await saveTempRooms(updatedRooms);
        }
      }
    },
  };
}
