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

import type { GuildTextBasedChannel } from "discord.js";
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ContainerBuilder,
  MediaGalleryBuilder,
  MediaGalleryItemBuilder,
  MessageFlags,
  PermissionsBitField,
  SeparatorBuilder,
  TextDisplayBuilder,
} from "discord.js";
import { ensureMessageContent, getPrefixCommand } from "@/utils/commands";
import { buildTopggVoteButton, panelMessage } from "@/utils/discord";
import { hasTopggVote } from "@/utils/topgg";
import type { AradhyahClient } from "@/types";

const SUPPORT_URL = "https://discord.gg/fbu64BmPFD";

/**
 * Replace this with your real banner image URL.
 * Example: hosted image from GitHub raw / CDN / website
 */
const MENTION_BANNER_URL = "https://cdn.discordapp.com/attachments/1472498552214388748/1490651242618163200/standard_1.gif?ex=69e4a6a7&is=69e35527&hm=2983831084a234586a95f381ff52b3fbbb3cf54516616163892bf616cc6c73fe&";

export default function registerMessageCreate(client: AradhyahClient): void {
  client.on("messageCreate", async (message) => {
    try {
      if (message.author.bot) {
        return;
      }

      if (!message.guild) {
        return;
      }

      const botId = client.user?.id;
      if (!botId) {
        return;
      }

      const mentionRegex = new RegExp(`^<@!?${botId}>$`);

      if (mentionRegex.test(message.content.trim())) {
        const inviteUrl = `https://discord.com/oauth2/authorize?client_id=${client.config.clientid}&permissions=8&scope=bot%20applications.commands`;

        const container = new ContainerBuilder()
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent("## Aradhyah Music"),
          )
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              [
                "### Hey there",
                "",
                `My prefix is \`${client.config.prefix}\``,
                `You can also use slash commands like \`/play\` and \`/help\`.`,
              ].join("\n"),
            ),
          )
          .addSeparatorComponents(new SeparatorBuilder())
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              [
                "### Quick Start",
                "",
                `• \`${client.config.prefix}play <song name>\``,
                "• `/play <song name>`",
                "• `/help`",
              ].join("\n"),
            ),
          )
          .addMediaGalleryComponents(
            new MediaGalleryBuilder().addItems(
              new MediaGalleryItemBuilder().setURL(MENTION_BANNER_URL),
            ),
          )
          .addActionRowComponents(
            new ActionRowBuilder<ButtonBuilder>().addComponents(
              new ButtonBuilder()
                .setLabel("Add to your server")
                .setStyle(ButtonStyle.Link)
                .setURL(inviteUrl),
              new ButtonBuilder()
                .setLabel("Support")
                .setStyle(ButtonStyle.Link)
                .setURL(SUPPORT_URL),
            ),
          );

        await message.reply({
          flags: MessageFlags.IsComponentsV2,
          components: [container],
          allowedMentions: { repliedUser: false },
        });
        return;
      }

      const args = ensureMessageContent(message, client.config.prefix);
      if (!args) {
        return;
      }

      const commandName = args.shift()?.toLowerCase();
      if (!commandName) {
        return;
      }

      const command = getPrefixCommand(client, commandName);
      if (!command) {
        return;
      }

      const permissionChannel = message.channel as GuildTextBasedChannel;

      if (command.developerOnly && !client.config.developers.includes(message.author.id)) {
        await message.channel.send(
          panelMessage({
            panel: {
              eyebrow: "Restricted",
              title: "Developer only",
              description: `${command.name} is reserved for developers.`,
            },
          }),
        );
        return;
      }

      if (command.voteOnly) {
        const voted = await hasTopggVote(client, message.author.id);
        if (!voted) {
          const voteButton = buildTopggVoteButton(client.config.clientid);
          await message.channel.send(
            panelMessage({
              panel: {
                eyebrow: "Vote required",
                title: "Top.gg vote required",
                description: "Vote for the bot on Top.gg to unlock this command.",
              },
              components: voteButton ? [voteButton] : undefined,
            }),
          );
          return;
        }
      }

      if (command.userPermissions?.length && message.member) {
        const permissions = PermissionsBitField.resolve(command.userPermissions);
        if (!permissionChannel.permissionsFor(message.member)?.has(permissions)) {
          await message.channel.send(
            panelMessage({
              panel: {
                eyebrow: "Permissions",
                title: "Missing permissions",
                description: `You need these permissions: ${command.userPermissions.join(", ")}.`,
              },
            }),
          );
          return;
        }
      }

      if (command.clientPermissions?.length && message.guild.members.me) {
        const permissions = PermissionsBitField.resolve(command.clientPermissions);
        if (!permissionChannel.permissionsFor(message.guild.members.me)?.has(permissions)) {
          await message.channel.send(
            panelMessage({
              panel: {
                eyebrow: "Permissions",
                title: "Bot permissions missing",
                description: `I need these permissions: ${command.clientPermissions.join(", ")}.`,
              },
            }),
          );
          return;
        }
      }

      if (command.category === "music" && message.guild.members.me) {
        const me = message.guild.members.me;
        const voicePermissions = message.member?.voice.channel?.permissionsFor(me);
        const textPermissions = permissionChannel.permissionsFor(me);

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
          await message.channel.send(
            panelMessage({
              panel: {
                eyebrow: "Permissions",
                title: "Missing music permissions",
                description:
                  "I need ViewChannel, SendMessages, EmbedLinks, Connect, and Speak permissions to run music commands.",
              },
            }),
          );
          return;
        }
      }

      await command.run(client, message, args);
    } catch (error) {
      const messageText = error instanceof Error ? error.message : String(error);
      await message.channel.send(
        panelMessage({
          panel: {
            eyebrow: "Runtime error",
            title: "Message command failed",
            description: messageText,
          },
        }),
      );
    }
  });
}