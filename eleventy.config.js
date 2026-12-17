import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export default function (config) {
  config.addFilter("asset", name => {
    const content = readFileSync("src/assets/" + name);
    const version = createHash("sha256").update(content).digest("hex").slice(0, 12);
    return "/assets/" + name + "?v=" + version;
  });
  config.addPassthroughCopy("src/assets");
  config.addPassthroughCopy({
    "node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2": "assets/dm-sans.woff2",
    "node_modules/@fontsource-variable/dm-sans/LICENSE": "assets/dm-sans-license.txt",
  });
  config.addFilter("ymd", date => date.toISOString().slice(0, 10));
  config.addFilter("latest", posts => posts.slice(-4).reverse());
  return {dir: {input: "src", output: "_site"}, markdownTemplateEngine: false};
}
