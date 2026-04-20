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

import { PermissionsBitField, type GuildMember, type GuildTextBasedChannel } from "discord.js";
import { getActivePlayer, hasCurrentTrack } from "@/utils/commands";
import {
  buildFilterPanel,
  buildTopggVoteButton,
  deletePlayerPanel,
  panelReply,
  refreshPlayerPanel,
  stopPlayerPanelUpdater,
} from "@/utils/discord";
import { hasTopggVote } from "@/utils/topgg";
import { clearVoiceStatus } from "@/utils/voiceStatus";
import type { AradhyahClient } from "@/types";

type FilterablePlayer = {
  filters: {
    setEqualizer: (bands: Array<{ band: number; gain: number }>) => Promise<unknown>;
    setTimescale: (data: { speed?: number; pitch?: number; rate?: number }) => Promise<unknown>;
    setRotation: (data: { rotationHz?: number }) => Promise<unknown>;
    setKaraoke: (data: {
      level?: number;
      monoLevel?: number;
      filterBand?: number;
      filterWidth?: number;
    }) => Promise<unknown>;
    setTremolo: (data: { frequency?: number; depth?: number }) => Promise<unknown>;
    setVibrato: (data: { frequency?: number; depth?: number }) => Promise<unknown>;
    clear: () => Promise<unknown>;
  };
  __activeFilterName?: string;
};

export default function registerInteractionCreate(client: AradhyahClient): void {
  client.on("interactionCreate", async (interaction) => {
    if (!interaction.inGuild()) {
      return;
    }

    /**
     * Help menu is handled inside help.ts using a message component collector.
     * We safely ignore it here so it does not interfere with the collector.
     */
    if (interaction.isStringSelectMenu()) {
      if (interaction.customId === "help_menu") {
        return;
      }

      return;
    }

    if (interaction.isButton()) {
      const playerControlIds = new Set([
        "prev",
        "rewind",
        "pause",
        "forward",
        "next",
        "voldown",
        "filters",
        "stop",
        "shuffle",
        "volup",
        "filter_bass",
        "filter_nightcore",
        "filter_vaporwave",
        "filter_8d",
        "filter_karaoke",
        "filter_tremolo",
        "filter_vibrato",
        "filter_reset",
      ]);

      if (!playerControlIds.has(interaction.customId)) {
        return;
      }

      const member = interaction.member as GuildMember;
      const guild = interaction.guild!;
      const player = getActivePlayer(client, interaction.guildId);

      if (!player) {
        await interaction.reply(panelReply({
          ephemeral: true,
          panel: {
            eyebrow: "Playback",
            title: "No active player",
            description: "There is no active player in this server.",
          },
        }));
        return;
      }

      const filterPlayer = player as typeof player & FilterablePlayer;

      const memberChannelId = member.voice.channelId;
      const botChannelId = guild.members.me?.voice.channelId ?? null;

      if (!memberChannelId || (botChannelId && memberChannelId !== botChannelId)) {
        await interaction.reply(panelReply({
          ephemeral: true,
          panel: {
            eyebrow: "Voice required",
            title: "Wrong voice channel",
            description: "You must be in the same voice channel as the bot to use player controls.",
          },
        }));
        return;
      }

      if (
        [
          "pause",
          "prev",
          "rewind",
          "forward",
          "next",
          "shuffle",
          "filter_bass",
          "filter_nightcore",
          "filter_vaporwave",
          "filter_8d",
          "filter_karaoke",
          "filter_tremolo",
          "filter_vibrato",
          "filter_reset",
        ].includes(interaction.customId)
        && !hasCurrentTrack(player)
      ) {
        await interaction.reply(panelReply({
          ephemeral: true,
          panel: {
            eyebrow: "Playback",
            title: "Nothing is playing",
            description: "Start playback before using player controls.",
          },
        }));
        return;
      }

      if (interaction.customId.startsWith("filter_")) {
        try {
          switch (interaction.customId) {
            case "filter_bass": {
              await filterPlayer.filters.setEqualizer([
                { band: 0, gain: 0.5 },
                { band: 1, gain: 0.4 },
                { band: 2, gain: 0.3 },
              ]);
              filterPlayer.__activeFilterName = "Bass";
              break;
            }

            case "filter_nightcore": {
              await filterPlayer.filters.setTimescale({
                speed: 1.25,
                pitch: 1.25,
                rate: 1,
              });
              filterPlayer.__activeFilterName = "Nightcore";
              break;
            }

            case "filter_vaporwave": {
              await filterPlayer.filters.setTimescale({
                speed: 0.8,
                pitch: 0.8,
                rate: 1,
              });
              filterPlayer.__activeFilterName = "Vaporwave";
              break;
            }

            case "filter_8d": {
              await filterPlayer.filters.setRotation({
                rotationHz: 0.2,
              });
              filterPlayer.__activeFilterName = "8D";
              break;
            }

            case "filter_karaoke": {
              await filterPlayer.filters.setKaraoke({
                level: 1,
                monoLevel: 1,
                filterBand: 220,
                filterWidth: 100,
              });
              filterPlayer.__activeFilterName = "Karaoke";
              break;
            }

            case "filter_tremolo": {
              await filterPlayer.filters.setTremolo({
                frequency: 4,
                depth: 0.8,
              });
              filterPlayer.__activeFilterName = "Tremolo";
              break;
            }

            case "filter_vibrato": {
              await filterPlayer.filters.setVibrato({
                frequency: 4,
                depth: 0.75,
              });
              filterPlayer.__activeFilterName = "Vibrato";
              break;
            }

            case "filter_reset": {
              await filterPlayer.filters.clear();
              filterPlayer.__activeFilterName = "None";
              break;
            }

            default:
              return;
          }

          await interaction.message.delete().catch(() => null);
          await refreshPlayerPanel(player);
          await interaction.deferUpdate();
          return;
        } catch (error) {
          if (interaction.deferred || interaction.replied) {
            await interaction.followUp(panelReply({
              ephemeral: true,
              panel: {
                eyebrow: "Filters",
                title: "Filter apply failed",
                description: error instanceof Error ? error.message : String(error),
              },
            }));
            return;
          }

          await interaction.reply(panelReply({
            ephemeral: true,
            panel: {
              eyebrow: "Filters",
              title: "Filter apply failed",
              description: error instanceof Error ? error.message : String(error),
            },
          }));
          return;
        }
      }

      try {
        switch (interaction.customId) {
          case "pause": {
            await player.pause(!player.paused);
            await refreshPlayerPanel(player);
            await interaction.deferUpdate();
            return;
          }

          case "next": {
            await player.stop();
            await interaction.deferUpdate();
            return;
          }

          case "stop": {
            stopPlayerPanelUpdater(player);
            await deletePlayerPanel(player);
            player.queue.clear();
            filterPlayer.__activeFilterName = "None";

            const voiceChannelId = (player as any)?.voiceChannel;
            if (voiceChannelId) {
              await clearVoiceStatus(voiceChannelId);
            }

            try {
              await player.destroy();
            } catch {
              // ignore destroy errors
            }

            await interaction.deferUpdate();
            return;
          }

          case "rewind": {
            const currentPosition = player.position ?? 0;
            const newPosition = Math.max(currentPosition - 10000, 0);

            await player.seek(newPosition);
            await refreshPlayerPanel(player);
            await interaction.deferUpdate();
            return;
          }

          case "forward": {
            const currentPosition = player.position ?? 0;
            const trackLength = player.current?.info.length ?? 0;
            const newPosition = trackLength > 0
              ? Math.min(currentPosition + 10000, trackLength)
              : currentPosition + 10000;

            await player.seek(newPosition);
            await refreshPlayerPanel(player);
            await interaction.deferUpdate();
            return;
          }

          case "voldown": {
            const currentVolume = player.volume ?? 100;
            const nextVolume = Math.max(currentVolume - 10, 0);

            await player.setVolume(nextVolume);
            await refreshPlayerPanel(player);
            await interaction.deferUpdate();
            return;
          }

          case "volup": {
            const currentVolume = player.volume ?? 100;
            const nextVolume = Math.min(currentVolume + 10, 200);

            await player.setVolume(nextVolume);
            await refreshPlayerPanel(player);
            await interaction.deferUpdate();
            return;
          }

          case "shuffle": {
            if (!player.queue.length) {
              await interaction.reply(panelReply({
                ephemeral: true,
                panel: {
                  eyebrow: "Queue",
                  title: "Queue is empty",
                  description: "There are no tracks waiting in the queue.",
                },
              }));
              return;
            }

            player.queue.shuffle();
            await refreshPlayerPanel(player);
            await interaction.deferUpdate();
            return;
          }

          case "filters": {
            await interaction.reply(panelReply({
              ephemeral: true,
              panel: {
                eyebrow: "Filters",
                title: "Select a filter",
                description: "Choose one filter below. The panel will close after applying.",
              },
              components: buildFilterPanel(),
            }));
            return;
          }

          case "prev": {
            await interaction.reply(panelReply({
              ephemeral: true,
              panel: {
                eyebrow: "Playback",
                title: "Previous track unavailable",
                description: "This controller does not have track history storage yet.",
              },
            }));
            return;
          }

          default:
            return;
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);

        if (interaction.deferred || interaction.replied) {
          await interaction.followUp(panelReply({
            ephemeral: true,
            panel: {
              eyebrow: "Runtime error",
              title: "Player action failed",
              description: message,
            },
          }));
          return;
        }

        await interaction.reply(panelReply({
          ephemeral: true,
          panel: {
            eyebrow: "Runtime error",
            title: "Player action failed",
            description: message,
          },
        }));
        return;
      }
    }

    if (!interaction.isChatInputCommand()) {
      return;
    }

    const command = client.slashCommands.get(interaction.commandName);
    if (!command) {
      await interaction.reply(panelReply({
        ephemeral: true,
        panel: {
          eyebrow: "Request rejected",
          title: "Unknown command",
          description: `The command ${interaction.commandName} is not available in this build.`,
        },
      }));
      return;
    }

    try {
      const guild = interaction.guild!;
      const member = interaction.member as GuildMember;
      const player = getActivePlayer(client, interaction.guildId);
      const memberChannelId = member.voice.channelId;
      const botChannelId = guild.members.me?.voice.channelId ?? null;
      const permissionChannel = interaction.channel as GuildTextBasedChannel | null;

      if (command.developerOnly && !client.config.developers.includes(interaction.user.id)) {
        await interaction.reply(panelReply({
          ephemeral: true,
          panel: {
            eyebrow: "Restricted",
            title: "Developer only",
            description: `/${interaction.commandName} is reserved for bot developers.`,
          },
        }));
        return;
      }

      if (command.voteOnly) {
        const voted = await hasTopggVote(client, interaction.user.id);

        if (!voted) {
          const voteButton = buildTopggVoteButton(client.config.clientid);

          await interaction.reply(panelReply({
            ephemeral: true,
            panel: {
              eyebrow: "Vote required",
              title: "Top.gg vote required",
              description: "Vote for the bot on Top.gg to unlock this command.",
            },
            components: voteButton ? [voteButton] : undefined,
          }));
          return;
        }
      }

      if (command.userPermissions?.length) {
        const permissions = PermissionsBitField.resolve(command.userPermissions);

        if (!permissionChannel?.permissionsFor(member)?.has(permissions)) {
          await interaction.reply(panelReply({
            ephemeral: true,
            panel: {
              eyebrow: "Permissions",
              title: "Missing permissions",
              description: `You need these permissions: ${command.userPermissions.join(", ")}.`,
            },
          }));
          return;
        }
      }

      if (command.clientPermissions?.length) {
        const permissions = PermissionsBitField.resolve(command.clientPermissions);
        const me = guild.members.me;

        if (!me || !permissionChannel?.permissionsFor(me)?.has(permissions)) {
          await interaction.reply(panelReply({
            ephemeral: true,
            panel: {
              eyebrow: "Permissions",
              title: "Bot permissions missing",
              description: `I need these permissions: ${command.clientPermissions.join(", ")}.`,
            },
          }));
          return;
        }
      }

      if (command.category === "music") {
        const me = guild.members.me;
        const voicePermissions = member.voice.channel && me
          ? member.voice.channel.permissionsFor(me)
          : null;
        const textPermissions = permissionChannel && me
          ? permissionChannel.permissionsFor(me)
          : null;

        const missingVoice = !voicePermissions?.has([
          PermissionsBitField.Flags.Connect,
          PermissionsBitField.Flags.Speak,
          PermissionsBitField.Flags.ViewChannel,
        ]);

        const missingText = !textPermissions?.has([
          PermissionsBitField.Flags.ViewChannel,
          PermissionsBitField.Flags.SendMessages,
          PermissionsBitField.Flags.EmbedLinks,
        ]);

        if (missingVoice || missingText) {
          await interaction.reply(panelReply({
            ephemeral: true,
            panel: {
              eyebrow: "Permissions",
              title: "Missing music permissions",
              description: "I need ViewChannel, SendMessages, EmbedLinks, Connect, and Speak permissions to run music commands.",
            },
          }));
          return;
        }
      }

      if (command.inVoice && !memberChannelId) {
        await interaction.reply(panelReply({
          ephemeral: true,
          panel: {
            eyebrow: "Voice required",
            title: "Join a voice channel",
            description: "You must be in a voice channel before using this command.",
          },
        }));
        return;
      }

      if (command.sameVoice && botChannelId && memberChannelId !== botChannelId) {
        await interaction.reply(panelReply({
          ephemeral: true,
          panel: {
            eyebrow: "Voice required",
            title: "Wrong voice channel",
            description: "You must join the same voice channel as the bot.",
          },
        }));
        return;
      }

      if (command.player && !player) {
        await interaction.reply(panelReply({
          ephemeral: true,
          panel: {
            eyebrow: "Playback",
            title: "No active player",
            description: "There is no active player in this server.",
          },
        }));
        return;
      }

      if (command.current && !hasCurrentTrack(player)) {
        await interaction.reply(panelReply({
          ephemeral: true,
          panel: {
            eyebrow: "Playback",
            title: "Nothing is playing",
            description: "Start playback before using this command.",
          },
        }));
        return;
      }

      await command.run(client, interaction);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      if (interaction.deferred || interaction.replied) {
        await interaction.followUp(panelReply({
          ephemeral: true,
          panel: {
            eyebrow: "Runtime error",
            title: "Command failed",
            description: message,
          },
        }));
        return;
      }

      await interaction.reply(panelReply({
        ephemeral: true,
        panel: {
          eyebrow: "Runtime error",
          title: "Command failed",
          description: message,
        },
      }));
    }
  });
}