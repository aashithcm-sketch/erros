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

import type { BotConfig } from "@/types";

const config: BotConfig = {
  clientid: "1495098428764721202",
  prefix: "ar!",
  engine: "ytsearch",
  color: 0xff0000,
  geniusToken: "",
  developers: ["1459163286552449189"],
  nodes: [
    {
      name: "Aradhyah-1",
      host: "lavalink-v4.triniumhost.com",
      password: "free",
      port: 443,
      secure: true,
    },
  ],
};

export default config;
