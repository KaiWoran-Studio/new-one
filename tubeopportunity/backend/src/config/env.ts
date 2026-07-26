import dotenv from "dotenv";

dotenv.config();

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value || value.trim().length === 0) {
    // eslint-disable-next-line no-console
    console.error(`Missing required environment variable: ${name}`);
    process.exit(1);
  }
  return value;
}

export const env = {
  youtubeApiKey: requireEnv("YOUTUBE_API_KEY"),
  geminiApiKey: requireEnv("GEMINI_API_KEY"),
  port: parseInt(process.env.PORT || "8000", 10),
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
};
