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

import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ContainerBuilder,
  MediaGalleryBuilder,
  MediaGalleryItemBuilder,
  MessageFlags,
  StringSelectMenuOptionBuilder,
  SeparatorBuilder,
  SeparatorSpacingSize,
  StringSelectMenuBuilder,
  TextDisplayBuilder,
  type InteractionReplyOptions,
  type InteractionUpdateOptions,
  type Message,
  type MessageActionRowComponentBuilder,
  type MessageEditOptions,
  type MessageReplyOptions,
  type Snowflake,
} from "discord.js";
import type { ExtendedPlayer, ExtendedTrack } from "@/types";

export interface PanelOptions {
  eyebrow?: string;
  title: string;
  description?: string;
  lines?: string[];
  imageUrl?: string;
  subtle?: boolean;
}

export interface PanelMessageOptions {
  panel: PanelOptions;
  components?: ActionRowBuilder<MessageActionRowComponentBuilder>[];
  ephemeral?: boolean;
}

export interface PanelEditOptions {
  panel: PanelOptions;
  components?: ActionRowBuilder<MessageActionRowComponentBuilder>[];
}

export interface MusicControllerOptions {
  paused?: boolean;
}

type PlayerWithPanelState = ExtendedPlayer & {
  message?: Message;
  __panelInterval?: NodeJS.Timeout | null;
};

export function formatTrackDuration(track: ExtendedTrack): string {
  return track.info.isStream ? "Live stream" : formatDuration(track.info.length);
}

export function formatDuration(durationMs: number): string {
  const totalSeconds = Math.floor(Math.max(0, durationMs) / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  }

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function truncate(value: string, maxLength: number): string {
  return value.length > maxLength ? `${value.slice(0, maxLength - 3)}...` : value;
}

export function buildPanel(options: PanelOptions): ContainerBuilder {
  const container = new ContainerBuilder();
  const bodyLines = options.lines?.filter(Boolean) ?? [];

  const eyebrow = options.eyebrow ? `### ${options.eyebrow}\n` : "";
  const header = `${eyebrow}## ${options.title}`;

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(header),
  );

  if (!options.subtle) {
    container.addSeparatorComponents(
      new SeparatorBuilder()
        .setDivider(true)
        .setSpacing(SeparatorSpacingSize.Small),
    );
  }

  if (options.imageUrl) {
    container.addMediaGalleryComponents(
      new MediaGalleryBuilder().addItems(
        new MediaGalleryItemBuilder()
          .setURL(options.imageUrl)
          .setDescription(" "),
      ),
    );
  }

  const mainText = [options.description, ...bodyLines]
    .filter(Boolean)
    .join("\n");

  if (mainText) {
    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(mainText),
    );
  }

  return container;
}

export function panelReply(options: PanelMessageOptions): InteractionReplyOptions {
  return {
    flags: options.ephemeral
      ? MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral
      : MessageFlags.IsComponentsV2,
    components: [buildPanel(options.panel), ...(options.components ?? [])] as any,
  };
}

export function panelEdit(options: PanelEditOptions): InteractionUpdateOptions & MessageEditOptions {
  return {
    flags: MessageFlags.IsComponentsV2,
    components: [buildPanel(options.panel), ...(options.components ?? [])] as any,
  };
}

export function panelMessage(options: PanelMessageOptions): MessageReplyOptions {
  return {
    flags: options.ephemeral
      ? MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral
      : MessageFlags.IsComponentsV2,
    components: [buildPanel(options.panel), ...(options.components ?? [])] as any,
  };
}

export function buildMusicController(
  options: MusicControllerOptions = {},
): ActionRowBuilder<ButtonBuilder>[] {
  const paused = options.paused ?? false;

  const row1 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId("prev")
      .setEmoji({ id: "1493003758572011541" })
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("rewind")
      .setEmoji({ id: "1493008005485170799" })
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("pause")
      .setEmoji({ id: paused ? "1493003785361166426" : "1493003654498750495" })
      .setStyle(paused ? ButtonStyle.Success : ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("forward")
      .setEmoji({ id: "1493003818453962993" })
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("next")
      .setEmoji({ id: "1493003876847325254" })
      .setStyle(ButtonStyle.Secondary),
  );

  const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId("voldown")
      .setEmoji({ id: "1493003612346122322" })
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("filters")
      .setEmoji({ id: "1493003673763188766" })
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("stop")
      .setEmoji({ id: "1493003898468958299" })
      .setStyle(ButtonStyle.Danger),
    new ButtonBuilder()
      .setCustomId("shuffle")
      .setEmoji({ id: "1493003855489925336" })
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("volup")
      .setEmoji({ id: "1493003633430630611" })
      .setStyle(ButtonStyle.Secondary),
  );

  return [row1, row2];
}

export function buildFilterPanel(): ActionRowBuilder<ButtonBuilder>[] {
  const row1 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId("filter_bass")
      .setLabel("Bass")
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId("filter_nightcore")
      .setLabel("Nightcore")
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId("filter_vaporwave")
      .setLabel("Vaporwave")
      .setStyle(ButtonStyle.Primary),
  );

  const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId("filter_8d")
      .setLabel("8D")
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId("filter_karaoke")
      .setLabel("Karaoke")
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId("filter_tremolo")
      .setLabel("Tremolo")
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId("filter_vibrato")
      .setLabel("Vibrato")
      .setStyle(ButtonStyle.Primary),
  );

  const row3 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId("filter_reset")
      .setLabel("Reset")
      .setStyle(ButtonStyle.Danger),
  );

  return [row1, row2, row3];
}

export function buildCommandMenu(
  commandNames: string[],
  disabled = false,
): ActionRowBuilder<StringSelectMenuBuilder> {
  return new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId("help_select")
      .setPlaceholder("Select a command")
      .setDisabled(disabled)
      .addOptions(
        commandNames.map((name) =>
          new StringSelectMenuOptionBuilder()
            .setLabel(name)
            .setValue(name)
            .setDescription(`Open /${name}`.slice(0, 100)),
        ),
      ),
  );
}

export function buildCategoryMenu(
  categoryNames: string[],
  disabled = false,
): ActionRowBuilder<StringSelectMenuBuilder> {
  return new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId("help_category")
      .setPlaceholder("Select a category")
      .setDisabled(disabled)
      .addOptions(
        categoryNames.map((name) =>
          new StringSelectMenuOptionBuilder()
            .setLabel(name)
            .setValue(name)
            .setDescription(`Browse ${name} commands`.slice(0, 100)),
        ),
      ),
  );
}

export function buildTopggVoteButton(botId?: string): ActionRowBuilder<ButtonBuilder> | undefined {
  if (!botId?.trim()) {
    return undefined;
  }

  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setLabel("Vote Now")
      .setStyle(ButtonStyle.Link)
      .setURL(`https://top.gg/bot/${botId.trim()}/vote`),
  );
}

export function isSendableChannel(channel: unknown): channel is { send: (options: object) => Promise<unknown> } {
  return typeof channel === "object"
    && channel !== null
    && "send" in channel
    && typeof channel.send === "function";
}

export function requesterName(track: ExtendedTrack): string {
  return track.info.requester?.user.username ?? "Unknown user";
}

export function voiceMention(channelId: Snowflake): string {
  return `<#${channelId}>`;
}

export function buildNowPlayingPanel(player: ExtendedPlayer, track: ExtendedTrack): ContainerBuilder {
  const current = track.info.isStream
    ? "Live"
    : formatDuration(player.position ?? 0);

  const total = track.info.isStream
    ? "Live stream"
    : formatTrackDuration(track);

  return buildPanel({
    eyebrow: "Aradhyah Music",
    title: "Now Playing",
    imageUrl: (track.info as any).artworkUrl || track.info.thumbnail || undefined,
    description: `[${truncate(track.info.title || "Unknown title", 70)}](${track.info.uri})`,
    lines: [
      `**Artist:** ${truncate(track.info.author || "Unknown artist", 48)}`,
      `**Duration:** ${current} / ${total}`,
      `**Volume:** ${player.volume ?? 100}%`,
      `**Loop:** ${String((player as any).loop || "none")}`,
      `**Autoplay:** ${(player as any).autoplay ? "On" : "Off"}`,
      `**Filter:** ${String((player as any).__activeFilterName || "None")}`,
      `**Requested by:** ${requesterName(track)}`,
    ],
  });
}

export async function refreshPlayerPanel(player: ExtendedPlayer): Promise<void> {
  const state = player as PlayerWithPanelState;
  const track = player.current as ExtendedTrack | undefined;

  if (!state.message || !track) {
    return;
  }

  try {
    await state.message.edit({
      flags: MessageFlags.IsComponentsV2,
      components: [
        buildNowPlayingPanel(player, track),
        ...buildMusicController({ paused: player.paused }),
      ] as any,
    });
  } catch {
    // ignore edit failures
  }
}

export async function deletePlayerPanel(player: ExtendedPlayer): Promise<void> {
  const state = player as PlayerWithPanelState;

  if (!state.message) {
    return;
  }

  try {
    await state.message.delete().catch(() => null);
  } finally {
    state.message = undefined;
  }
}

export function stopPlayerPanelUpdater(player: ExtendedPlayer): void {
  const state = player as PlayerWithPanelState;

  if (state.__panelInterval) {
    clearInterval(state.__panelInterval);
    state.__panelInterval = null;
  }
}

export function startPlayerPanelUpdater(player: ExtendedPlayer): void {
  const state = player as PlayerWithPanelState;

  stopPlayerPanelUpdater(player);

  state.__panelInterval = setInterval(async () => {
    const currentTrack = player.current as ExtendedTrack | undefined;

    if (!currentTrack) {
      stopPlayerPanelUpdater(player);
      await deletePlayerPanel(player);
      return;
    }

    await refreshPlayerPanel(player);
  }, 3000);
}