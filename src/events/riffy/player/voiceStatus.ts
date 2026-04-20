import type { BotEventHandler } from "@/types";
import { clearVoiceStatus, setVoiceStatus } from "@/utils/voiceStatus";

const handler: BotEventHandler = async (client) => {
  const riffy = client.riffy as any;

  riffy.on("trackStart", async (player: any, track: any) => {
    const voiceChannelId = player?.voiceChannel;
    if (!voiceChannelId) return;

    await setVoiceStatus(
      voiceChannelId,
      `<a:msuic:1430786787185266774> ${track?.info?.title ?? "Unknown Track"}`.slice(0, 100)
    );
  });

  riffy.on("queueEnd", async (player: any) => {
    const voiceChannelId = player?.voiceChannel;
    if (!voiceChannelId) return;

    const is247 =
      player?.get?.("247") === true ||
      player?.get?.("24/7") === true ||
      player?.get?.("twentyFourSeven") === true;

    if (is247) {
      await setVoiceStatus(voiceChannelId, "<a:fly:1471005127908524062>/play to play music<a:fly:1471005127908524062>");
      return;
    }

    await clearVoiceStatus(voiceChannelId);
  });

  riffy.on("trackEnd", async (player: any) => {
    const voiceChannelId = player?.voiceChannel;
    if (!voiceChannelId) return;

    const queueLength = Array.isArray(player?.queue)
      ? player.queue.length
      : typeof player?.queue?.length === "number"
        ? player.queue.length
        : typeof player?.queue?.size === "number"
          ? player.queue.size
          : 0;

    if (queueLength > 0) return;

    const is247 =
      player?.get?.("247") === true ||
      player?.get?.("24/7") === true ||
      player?.get?.("twentyFourSeven") === true;

    if (is247) {
      await setVoiceStatus(voiceChannelId, "<a:fly:1471005127908524062>/play to play music<a:fly:1471005127908524062>");
      return;
    }

    await clearVoiceStatus(voiceChannelId);
  });

  riffy.on("playerDisconnect", async (player: any) => {
    const voiceChannelId = player?.voiceChannel;
    if (!voiceChannelId) return;

    await clearVoiceStatus(voiceChannelId);
  });

  riffy.on("playerDestroy", async (player: any) => {
    const voiceChannelId = player?.voiceChannel;
    if (!voiceChannelId) return;

    await clearVoiceStatus(voiceChannelId);
  });
};

export default handler;