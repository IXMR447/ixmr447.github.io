import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";

export default function (config) {
  const assets = new Map();
  config.addWatchTarget("src/ui");
  config.on("eleventy.before", async ({ directories }) => {
    const outdir = join(directories.output, "assets");
    const entries = ["home.css", "content.css", "home.js", "site.js"];
    await build({
      entryPoints: entries.map(name => "src/ui/" + name),
      outdir, bundle: true, minify: true, external: ["*.woff2"], charset: "utf8",
    });
    for (const name of [...entries, "orbit.svg"]) {
      const file = join(name === "orbit.svg" ? "src/assets" : outdir, name);
      const hash = createHash("sha256").update(readFileSync(file)).digest("hex").slice(0, 12);
      assets.set(name, "/assets/" + name + "?v=" + hash);
    }
  });
  config.addFilter("asset", name => assets.get(name));
  config.addPassthroughCopy("src/assets");
  config.addPassthroughCopy({
    "node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2": "assets/dm-sans.woff2",
    "node_modules/@fontsource-variable/dm-sans/LICENSE": "assets/dm-sans-license.txt",
  });
  config.addFilter("ymd", date => date.toISOString().slice(0, 10));
  config.addFilter("latest", posts => posts.slice(-4).reverse());
  return {dir: {input: "src", output: "_site"}, markdownTemplateEngine: false};
}
