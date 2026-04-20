/**
 * Project: Aradhyah Music
 * Author: KoDdy, Razi
 * Organization: Infinity
 *
 * This project is open-source and free to use, modify, and distribute.
 * If you encounter any issues, errors, or have questions,
 * please contact us through the official support server:
 * https://discord.gg/fbu64BmPFD
 */

import {
  ChannelType,
  type GuildMember,
} from "discord.js";
import {
  deletePlayerPanel,
  stopPlayerPanelUpdater,
} from "@/utils/discord";
import { is247Enabled } from "@/storage/guildSettings";
import type { ExtendedPlayer, AradhyahClient } from "@/types";

export default function registerVoiceStateUpdate(client: AradhyahClient): void {
  client.on("voiceStateUpdate", async (oldState, newState) => {
    const botId = client.user?.id;
    if (!botId) {
      return;
    }

    const guildId = newState.guild.id;
    const player = client.riffy.players.get(guildId) as ExtendedPlayer | undefined;

    if (!player) {
      return;
    }

    const botVoiceChannelId = player.voiceChannel;

    // Bot was disconnected from voice
    if (
      oldState.id === botId
      && oldState.channelId
      && !newState.channelId
    ) {
      stopPlayerPanelUpdater(player);
      await deletePlayerPanel(player);

      try {
        await player.destroy();
      } catch {
        // ignore destroy errors
      }

      return;
    }

    if (!botVoiceChannelId) {
      return;
    }

    if (
      oldState.channelId !== botVoiceChannelId
      && newState.channelId !== botVoiceChannelId
    ) {
      return;
    }

    const voiceChannel =
      newState.guild.channels.cache.get(botVoiceChannelId)
      ?? oldState.guild.channels.cache.get(botVoiceChannelId);

    if (
      !voiceChannel
      || (
        voiceChannel.type !== ChannelType.GuildVoice
        && voiceChannel.type !== ChannelType.GuildStageVoice
      )
    ) {
      return;
    }

    const nonBotMembers = voiceChannel.members.filter(
      (member: GuildMember) => !member.user.bot,
    );

    if (nonBotMembers.size === 0 && !is247Enabled(player.guildId)) {
      stopPlayerPanelUpdater(player);
      await deletePlayerPanel(player);

      try {
        await player.destroy();
      } catch {
        // ignore destroy errors
      }
    }
  });
}