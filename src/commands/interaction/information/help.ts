import {
  ActionRowBuilder,
  ContainerBuilder,
  MediaGalleryBuilder,
  MediaGalleryItemBuilder,
  MessageFlags,
  StringSelectMenuBuilder,
  TextDisplayBuilder,
} from "discord.js";
import type { SlashCommand } from "@/types";

const HELP_BANNER = "https://media.discordapp.net/attachments/1461708208904343707/1495109946369376256/Untitled.png?ex=69e50d25&is=69e3bba5&hm=cb0a5aecd5be7baa074e269e12518be177bbe602a853b18ea8d5d99db9277a33&=&format=webp&quality=lossless&width=1390&height=724";

function titleCase(str: string) {
  return str
    .split(/[_\s-]+/)
    .map(s => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ");
}

function icon(cat: string) {
  switch (cat) {
    case "music": return "<:music:1430654046657843266>";
    case "queue": return "<:queue:1430772894337728603>";
    case "playlist": return "<:playlist:1430774609095037139>";
    case "info": return "<:info:1430774851244789770>";
    default: return "";
  }
}

function hidden(cat: string) {
  return (
    cat.includes("filter") ||
    cat.includes("favorite") ||
    cat.includes("favourite")
  );
}

const command: SlashCommand = {
  name: "help",
  description: "Open help menu",

  async run(client, interaction) {

    const commands = [...client.slashCommands.values()];
    const map = new Map<string, SlashCommand[]>();

    for (const cmd of commands) {
      const cat = (cmd.category ?? "other").toLowerCase();

      if (hidden(cat)) continue;

      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(cmd);
    }

    const categoryList = [...map.keys()].sort();
    const categories = ["home", ...categoryList];

    let current = "home";

    const buildMenu = (disabled = false) =>
      new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId("help_menu")
          .setPlaceholder(titleCase(current))
          .setDisabled(disabled)
          .addOptions(
            categories.map(c => ({
              label: titleCase(c),
              value: c,
            }))
          )
      );

    const build = (disabled = false) => {

      // 🏠 HOME
      if (current === "home") {
        return new ContainerBuilder()
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent("## Aradhyah Music Help")
          )
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              "Select a category from the menu below to view available commands."
            )
          )
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              categoryList.length
                ? categoryList.map(c => `${icon(c)} ${titleCase(c)}`).join("\n")
                : "No categories found"
            )
          )
          .addMediaGalleryComponents(
            new MediaGalleryBuilder().addItems(
              new MediaGalleryItemBuilder().setURL(HELP_BANNER)
            )
          )
          .addActionRowComponents(buildMenu(disabled));
      }

      // 📂 CATEGORY
      const cmds = map.get(current) ?? [];

      return new ContainerBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(`## ${titleCase(current)} Commands`)
        )
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            cmds.length
              ? cmds.map(c => `• **/${c.name}** — ${c.description}`).join("\n")
              : "No commands in this category"
          )
        )
        .addMediaGalleryComponents(
          new MediaGalleryBuilder().addItems(
            new MediaGalleryItemBuilder().setURL(HELP_BANNER)
          )
        )
        .addActionRowComponents(buildMenu(disabled));
    };

    await interaction.reply({
      flags: MessageFlags.IsComponentsV2,
      components: [build(false)],
    });

    const msg = await interaction.fetchReply();

    const collector = msg.createMessageComponentCollector({ time: 60000 });

    collector.on("collect", async (i) => {
      if (!i.isStringSelectMenu()) return;

      if (i.user.id !== interaction.user.id) {
        return i.reply({ content: "This menu is not for you.", ephemeral: true });
      }

      const value = i.values[0];

      if (!categories.includes(value)) return;

      current = value;

      await i.update({
        components: [build(false)],
      });
    });

    collector.on("end", async () => {
      await msg.edit({
        components: [build(true)], // 🔒 disable menu after timeout
      }).catch(() => {});
    });
  },
};

export default command;