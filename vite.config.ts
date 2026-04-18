import path from "node:path";
import { sentryVitePlugin } from "@sentry/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(() => {
  return {
    server: {
      port: 3000,
      host: "0.0.0.0",
    },
    plugins: [
      tailwindcss(),
      react(),
      sentryVitePlugin({
        org: process.env.SENTRY_ORG,
        project: process.env.SENTRY_PROJECT,
        authToken: process.env.SENTRY_AUTH_TOKEN,
        telemetry: false,
      }),
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "."),
        "zod/v3": path.resolve(__dirname, "node_modules/zod"),
      },
    },
    build: {
      sourcemap: true,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: "react-vendor",
                test: /[\\/]node_modules[\\/](react|react-dom|react-router-dom)[\\/]/,
                priority: 40,
              },
              {
                name: "ui-vendor",
                test: /[\\/]node_modules[\\/](lucide-react|recharts)[\\/]/,
                priority: 30,
              },
              {
                name: "firebase-auth",
                test: /[\\/]node_modules[\\/](@firebase[\\/]auth|firebase[\\/]auth)[\\/]/,
                priority: 25,
              },
              {
                name: "firebase-firestore",
                test: /[\\/]node_modules[\\/](@firebase[\\/]firestore|firebase[\\/]firestore|@firebase[\\/]webchannel-wrapper)[\\/]/,
                priority: 25,
                maxSize: 300 * 1024,
              },
              {
                name: "firebase-storage",
                test: /[\\/]node_modules[\\/](@firebase[\\/]storage|firebase[\\/]storage)[\\/]/,
                priority: 25,
              },
              {
                name: "firebase-functions",
                test: /[\\/]node_modules[\\/](@firebase[\\/]functions|firebase[\\/]functions)[\\/]/,
                priority: 25,
              },
              {
                name: "firebase-messaging",
                test: /[\\/]node_modules[\\/](@firebase[\\/]messaging|firebase[\\/]messaging)[\\/]/,
                priority: 25,
              },
              {
                name: "firebase-optional",
                test: /[\\/]node_modules[\\/](@firebase[\\/](analytics|performance|remote-config|app-check|installations)|firebase[\\/](analytics|performance|remote-config|app-check|installations))[\\/]/,
                priority: 25,
              },
              {
                name: "firebase-vendor",
                test: /[\\/]node_modules[\\/](firebase|@firebase)[\\/]/,
                priority: 10,
                maxSize: 250 * 1024,
              },
              {
                name: "dataconnect-vendor",
                test: /dataconnect-generated/,
                priority: 20,
              },
            ],
          },
        },
      },
    },
  };
});
