import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { fileURLToPath } from "node:url";

// client:late hydrates an island behind the first largest paint (src/lib/client-late.ts).
const clientLate = {
  name: "client-late",
  hooks: {
    "astro:config:setup": ({ addClientDirective }) =>
      addClientDirective({
        name: "late",
        entrypoint: fileURLToPath(new URL("./src/lib/client-late.ts", import.meta.url)),
      }),
  },
};

// The docs live at sproutboat.com/ikada. The build writes under dist/ikada so the files sit at
// the same paths they are served from, whether this app is visited directly or through the
// sproutboat.com proxy (see README.md, "Deploying").
export default defineConfig({
  site: "https://sproutboat.com",
  base: "/ikada",
  outDir: "./dist/ikada",
  build: { format: "file" },
  trailingSlash: "ignore",
  devToolbar: { enabled: false },
  prefetch: { defaultStrategy: "hover" },
  integrations: [react(), clientLate],
  server: { host: true },
  vite: {
    plugins: [tailwindcss()],
    // ikada's source sits one level up; React must stay a single copy across both.
    resolve: { dedupe: ["react", "react-dom"] },
    server: { fs: { allow: [".."] } },
  },
});
