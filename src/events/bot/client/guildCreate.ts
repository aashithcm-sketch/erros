import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  EmbedBuilder,
  Guild,
  PermissionsBitField,
  type GuildTextBasedChannel,
} from "discord.js";
import type { BotEventHandler } from "@/types";
import { resolveBotInviter } from "@/utils/inviteTracker";

const BOT_NAME = "Aradhyah Music";
const PREFIX = "a!";

const INVITE_URL = "https://discord.com/oauth2/authorize?client_id=1495098428764721202&permissions=871613200727249&integration_type=0&scope=bot+applications.commands";
const SUPPORT_URL = "https://discord.gg/Erh7zeuDHb";
const THUMBNAIL_URL = "https://cdn.discordapp.com/attachments/1472498552214388748/1490651241414398052/Untitled_1.png?ex=69e4a6a6&is=69e35526&hm=827a641d8c6dde1e70969d0e21b8ceb59decb7ff42b1708caab1246cae9a863e&";
const BANNER_URL = "https://cdn.discordapp.com/attachments/1472498552214388748/1490651242618163200/standard_1.gif?ex=69e4a6a7&is=69e35527&hm=2983831084a234586a95f381ff52b3fbbb3cf54516616163892bf616cc6c73fe&";

async function findWelcomeChannel(guild: Guild): Promise<GuildTextBasedChannel | null> {
  const me = guild.members.me ?? await guild.members.fetchMe().catch(() => null);
  if (!me) return null;

  if (
    guild.systemChannel &&
    guild.systemChannel.permissionsFor(me).has([
      PermissionsBitField.Flags.ViewChannel,
      PermissionsBitField.Flags.SendMessages,
      PermissionsBitField.Flags.EmbedLinks,
    ])
  ) {
    return guild.systemChannel as GuildTextBasedChannel;
  }

  const textChannel = guild.channels.cache
    .filter((channel) => channel.type === ChannelType.GuildText)
    .find((channel) =>
      channel.permissionsFor(me).has([
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.EmbedLinks,
      ])
    );

  return (textChannel as GuildTextBasedChannel | undefined) ?? null;
}

function buildButtons() {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setLabel("Invite Me")
      .setStyle(ButtonStyle.Link)
      .setURL(INVITE_URL),
    new ButtonBuilder()
      .setLabel("Support Server")
      .setStyle(ButtonStyle.Link)
      .setURL(SUPPORT_URL),
  );
}

function buildServerEmbed(botAvatar?: string) {
  return new EmbedBuilder()
    .setAuthor({
      name: BOT_NAME,
      iconURL: botAvatar,
    })
    .setTitle("Aradhyah Music has arrived")
    .setDescription(
      [
        "A premium music experience is now ready in your server with",
        "smooth playback and powerful controls.",
        "",
        "**Getting Started**",
        "`/play <song>` — Play music instantly",
        "`/queue` — View queue",
        "`/skip` — Skip track",
        "`/help` — Show commands",
        "",
        `**Prefix:** ${PREFIX}`,
      ].join("\n")
    )
    .setThumbnail(THUMBNAIL_URL)
    .setImage(BANNER_URL);
}

function buildInviterDmEmbed(botAvatar?: string) {
  return new EmbedBuilder()
    .setAuthor({
      name: BOT_NAME,
      iconURL: botAvatar,
    })
    .setTitle("Aradhyah Music is now live in your server.")
    .setDescription(
      [
        "Aradhyah is now ready — delivering a premium",
        "music experience with flawless playback and",
        "advanced controls.",
        "",
        "**Startup Instructions**",
        "`/play <song>` — Play music instantly",
        "`/queue` — View queue",
        "`/skip` — Skip track",
        "`/help` — Show commands",
        "",
        `**Prefix:** ${PREFIX}`,
        "",
        "✨ If you like Aradhyah, add me to more servers",
        "and share the experience!",
      ].join("\n")
    )
    .setThumbnail(THUMBNAIL_URL)
    .setImage(BANNER_URL);
}

const handler: BotEventHandler = async (client) => {
  client.on("guildCreate", async (guild: Guild) => {
    const botAvatar = client.user?.displayAvatarURL();
    const buttons = buildButtons();

    const welcomeChannel = await findWelcomeChannel(guild);
    if (welcomeChannel) {
      await welcomeChannel.send({
        embeds: [buildServerEmbed(botAvatar)],
        components: [buttons],
      }).catch(() => null);
    }

    const usedInvite = await resolveBotInviter(guild);
    if (usedInvite?.inviter) {
      await usedInvite.inviter.send({
        embeds: [buildInviterDmEmbed(botAvatar)],
        components: [buttons],
      }).catch(() => null);
    }
  });
};

export default handler;