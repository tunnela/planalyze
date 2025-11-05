import { fileURLToPath, URL } from "node:url";
import { readFileSync } from "node:fs";
import { defineConfig } from "vite";

export default ({ mode }) => {
  return defineConfig({
    root: "./src/",
    server: {
      host: "0.0.0.0",
      port: 3333,
    },
    build: {
      outDir: "../www/",
      emptyOutDir: true,
    },
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
  });
};
