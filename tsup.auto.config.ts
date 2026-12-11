import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    auto: "src/auto.ts",
  },
  dts: true,
  sourcemap: false,
  clean: false,
  splitting: false,
  minify: true,
  format: ["esm", "iife"],
  globalName: "AkshaMDEditor",
  platform: "browser",
  noExternal: [/.*/],
  define: {
    "process.env.NODE_ENV": '"production"',
  },
});
