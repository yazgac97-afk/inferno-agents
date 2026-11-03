import { defineConfig } from "vite";
import { cpSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));

// During development Vite serves root assets/ at /assets/ without a second copy.
// The app uses absolute loader URLs; preserve those paths in production builds.
// publicDir must not be the project root (that would publish source/config files).
export default defineConfig({
  publicDir: false,
  plugins: [
    {
      name: "copy-original-static-assets",
      apply: "build",
      writeBundle(options) {
        const output = resolve(root, options.dir || "dist");
        cpSync(resolve(root, "assets"), resolve(output, "assets"), {
          recursive: true,
        });
        cpSync(resolve(root, "licenses"), resolve(output, "licenses"), {
          recursive: true,
        });
      },
    },
  ],
});
