import { Guild } from "discord.js";
import type { BotEventHandler } from "@/types";
import { cacheAllInvites, cacheGuildInvites } from "@/utils/inviteTracker";

const handler: BotEventHandler = async (client) => {
  client.once("ready", async () => {
    await cacheAllInvites(client);
  });

  client.on("inviteCreate", async (invite) => {
    if (invite.guild instanceof Guild) {
      await cacheGuildInvites(invite.guild);
    }
  });

  client.on("inviteDelete", async (invite) => {
    if (invite.guild instanceof Guild) {
      await cacheGuildInvites(invite.guild);
    }
  });

  client.on("guildCreate", async (guild) => {
    await cacheGuildInvites(guild);
  });
};

export default handler;