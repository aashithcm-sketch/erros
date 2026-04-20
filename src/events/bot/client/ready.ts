/**
 * Project: Aradhyah Music
 * Author: KoDdy, Razi
 * Organization: Infinity
 */

import { ActivityType, Events } from "discord.js";
import type { AradhyahClient } from "@/types";
import { log } from "@/utils/logger";
import { postTopggStats } from "@/utils/topgg";

type ExtendedClient = AradhyahClient & {
  __presenceInterval?: NodeJS.Timeout;
};

function getServerCount(client: AradhyahClient): number {
  return client.guilds.cache.size;
}

function getUserCount(client: AradhyahClient): number {
  return client.guilds.cache.reduce((acc, guild) => acc + (guild.memberCount ?? 0), 0);
}

function buildStatuses(client: AradhyahClient) {
  return [
    {
      name: `${getServerCount(client)} servers`,
      type: ActivityType.Watching,
    },
    {
      name: `${getUserCount(client)} users`,
      type: ActivityType.Watching,
    },
    {
      name: "/play | /help",
      type: ActivityType.Listening,
    },
    {
      name: "Aradhyah Music",
      type: ActivityType.Listening,
    },
  ];
}

function startRotation(client: AradhyahClient) {
  const c = client as ExtendedClient;

  if (c.__presenceInterval) {
    clearInterval(c.__presenceInterval);
  }

  let index = 0;

  const update = () => {
    const statuses = buildStatuses(client);
    const current = statuses[index % statuses.length];

    client.user?.setPresence({
      activities: [
        {
          name: current.name,
          type: current.type,
        },
      ],
      status: "idle",
    });

    index++;
  };

  update();

  c.__presenceInterval = setInterval(update, 15000); // 15 sec rotation
}

export default function registerReady(client: AradhyahClient): void {
  client.on(Events.ClientReady, async (readyClient) => {
    client.riffy.init(readyClient.user.id);

    startRotation(client); // 🔥 NEW

    await postTopggStats(client);

    log("success", "client", `Logged in as ${readyClient.user.tag}`);
  });

  // 🔥 LIVE UPDATE EVENTS
  client.on(Events.GuildCreate, () => startRotation(client));
  client.on(Events.GuildDelete, () => startRotation(client));
  client.on(Events.GuildMemberAdd, () => startRotation(client));
  client.on(Events.GuildMemberRemove, () => startRotation(client));
}