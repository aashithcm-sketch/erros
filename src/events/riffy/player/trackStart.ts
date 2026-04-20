import { MessageFlags } from "discord.js";
import {
  buildMusicController,
  buildNowPlayingPanel,
  deletePlayerPanel,
  startPlayerPanelUpdater,
  stopPlayerPanelUpdater,
} from "@/utils/discord";
import type { ExtendedPlayer, ExtendedTrack, AradhyahClient } from "@/types";

export default function registerTrackStart(client: AradhyahClient): void {
  client.riffy.on("trackStart", async (rawPlayer, rawTrack) => {
    const player = rawPlayer as ExtendedPlayer;
    const track = rawTrack as ExtendedTrack;
    const channel = client.channels.cache.get(player.textChannel);

    if (!channel || !("send" in channel) || typeof channel.send !== "function") {
      return;
    }

    stopPlayerPanelUpdater(player);
    await deletePlayerPanel(player);

    const message = await channel.send({
      flags: MessageFlags.IsComponentsV2,
      components: [
        buildNowPlayingPanel(player, track),
        ...buildMusicController({ paused: player.paused }),
      ] as any,
    });

    (player as any).message = message;
    startPlayerPanelUpdater(player);
  });
}