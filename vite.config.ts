import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig, loadEnv } from "vite";
import { devContactPlugin } from "./server/devContactPlugin.ts";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const environment = loadEnv(mode, process.cwd(), "TELEGRAM_");

  return {
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      devContactPlugin({
        TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN ?? environment.TELEGRAM_BOT_TOKEN,
        TELEGRAM_CHAT_ID: process.env.TELEGRAM_CHAT_ID ?? environment.TELEGRAM_CHAT_ID,
      }),
    ],
  };
});
