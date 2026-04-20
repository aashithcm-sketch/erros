import type { Guild, Invite } from "discord.js";
import type { AradhyahClient } from "@/types";

type InviteSnapshot = Map<string, number>;

const inviteCache = new Map<string, InviteSnapshot>();

function buildSnapshot(invites: Map<string, Invite>): InviteSnapshot {
  const snapshot: InviteSnapshot = new Map();

  for (const [code, invite] of invites) {
    snapshot.set(code, invite.uses ?? 0);
  }

  return snapshot;
}

export async function cacheGuildInvites(guild: Guild): Promise<void> {
  try {
    const invites = await guild.invites.fetch();
    inviteCache.set(guild.id, buildSnapshot(invites));
  } catch {
    // ignore missing permissions / disabled invites
  }
}

export async function cacheAllInvites(client: AradhyahClient): Promise<void> {
  for (const guild of client.guilds.cache.values()) {
    await cacheGuildInvites(guild);
  }
}

export async function resolveBotInviter(guild: Guild): Promise<Invite | null> {
  try {
    const previous = inviteCache.get(guild.id) ?? new Map<string, number>();
    const currentInvites = await guild.invites.fetch();
    const current = buildSnapshot(currentInvites);

    inviteCache.set(guild.id, current);

    for (const invite of currentInvites.values()) {
      const oldUses = previous.get(invite.code) ?? 0;
      const newUses = invite.uses ?? 0;

      if (newUses > oldUses) {
        return invite;
      }
    }

    return null;
  } catch {
    return null;
  }
}