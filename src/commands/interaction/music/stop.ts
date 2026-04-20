/**
 * Project: Aradhyah Music
 * Author: KoDdy, Razi
 * Organization: Infinity
 */

import { getPlayer } from "@/utils/commands";
import { panelReply, voiceMention } from "@/utils/discord";
import { clearVoiceStatus } from "@/utils/voiceStatus"; // ✅ ADDED
import type { SlashCommand } from "@/types";

const command: SlashCommand = {
  name: "stop",
  description: "Stop playback and disconnect the bot.",
  inVoice: true,
  sameVoice: true,
  player: true,

  async run(client, interaction) {
    const player = getPlayer(client, interaction.guildId)!;
    const channelId = player.voiceChannel;

    // ✅ CLEAR VOICE STATUS BEFORE DESTROY
    if (channelId) {
      await clearVoiceStatus(channelId);
    }

    player.queue.clear();
    await player.destroy();

    await interaction.reply(panelReply({
      panel: {
        eyebrow: "Playback",
        title: "Playback stopped",
        description: `Playback stopped and the bot left ${voiceMention(channelId)}.`,
      },
    }));
  },
};

export default command;