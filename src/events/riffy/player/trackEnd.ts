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

import { stopPlayerPanelUpdater } from "@/utils/discord";
import type { ExtendedPlayer, AradhyahClient } from "@/types";

export default function registerTrackEnd(client: AradhyahClient): void {
  client.riffy.on("trackEnd", async (rawPlayer) => {
    const player = rawPlayer as ExtendedPlayer;

    // Stop old panel updater during transition.
    // New trackStart will create the next controller.
    // queueEnd will clean up if playback fully ends.
    stopPlayerPanelUpdater(player);
  });
}