import { REST } from "discord.js";

const token = process.env.TOKEN?.trim();

if (!token) {
  throw new Error("Missing TOKEN in environment. Set TOKEN in .env before using voice status.");
}

const rest = new REST({ version: "10" }).setToken(token);

export async function setVoiceStatus(channelId: string, status: string): Promise<void> {
  try {
    await rest.put(`/channels/${channelId}/voice-status`, {
      body: {
        status: status.slice(0, 100),
      },
    });
  } catch (error) {
    console.error("Failed to set voice status:", error);
  }
}

export async function clearVoiceStatus(channelId: string): Promise<void> {
  try {
    await rest.put(`/channels/${channelId}/voice-status`, {
      body: {
        status: "",
      },
    });
  } catch (error) {
    console.error("Failed to clear voice status:", error);
  }
}