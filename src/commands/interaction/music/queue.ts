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

import { getPlayer } from "@/utils/commands";
import { formatDuration, panelReply, truncate } from "@/utils/discord";
import type { SlashCommand } from "@/types";

const command: SlashCommand = {
  name: "queue",
  description: "Show the active queue and the next tracks.",
  inVoice: true,
  sameVoice: true,
  player: true,
  current: true,

  async run(client, interaction) {
    const player = getPlayer(client, interaction.guildId)!;
    const current = player.current!;

    const queue = player.queue.length > 10
      ? player.queue.slice(0, 10)
      : player.queue;

    const upcoming = queue.length > 0
      ? queue
          .map((track, index) => {
            const title = truncate(track.info.title || "Unknown title", 45);
            const author = truncate(track.info.author || "Unknown artist", 28);
            return `**${index + 1}.** ${title} — ${author}`;
          })
          .join("\n")
      : "No tracks are waiting in the queue.";

    await interaction.reply(panelReply({
      panel: {
        eyebrow: "Queue",
        title: "Playback Queue",
        imageUrl: (current.info as any).artworkUrl || current.info.thumbnail || undefined,
        description: `[${truncate(current.info.title || "Unknown title", 80)}](${current.info.uri})`,
        lines: [
          `**Artist:** ${truncate(current.info.author || "Unknown artist", 48)}`,
          `**Duration:** ${current.info.isStream ? "Live stream" : formatDuration(current.info.length)}`,
          `**Queue size:** ${player.queue.length}`,
          `**Loop mode:** ${String((player as any).loop || "none")}`,
          "",
          "**Upcoming tracks:**",
          upcoming,
        ],
      },
    }));
  },
};

export default command;