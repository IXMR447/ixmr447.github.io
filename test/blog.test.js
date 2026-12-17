import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const html = file => readFileSync(join("_site", file),"utf8");
test("the homepage links to all four sections", () => {
  for (const name of ["about","notes","lab","misc"]) {
    assert.ok(html("index.html").includes('href="/'+name+'/"'));
    assert.ok(html(name+"/index.html").includes('href="/'+name+'/" aria-current="page"'));
  }
});
test("pages have a heading and all absolute internal links resolve", () => {
  for (const file of readdirSync("_site", {recursive:true}).filter(file => file.endsWith(".html"))) {
    const page = html(file);
    assert.match(page, /<h1[ >]/);
    for (const [,url] of page.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      if (url.startsWith("//")) continue;
      const path = decodeURI(url) + (url.endsWith("/") ? "index.html" : "");
      assert.ok(existsSync(join("_site",path)), file+" -> "+url);
    }
  }
});
