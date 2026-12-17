import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const html = file => readFileSync(join("_site", file),"utf8");
test("homepage title and scrolling sections render in reading order", () => {
  const home = html("index.html");
  const title = home.match(/<h1 lang="en">(.*?)<\/h1>/)[1].replace(/<[^>]+>/g, "");
  assert.equal(title, "INFINITY: Explore the Unknown");
  assert.match(home, /aria-label="IXMR 首页"[^>]*><img [^>]*>IXMR<\/a>/);
  const covers = [...home.matchAll(/<a class="space [^"]+" href="([^"]+)"/g)];
  assert.deepEqual(covers.map(match => match[1]), ["/about/", "/notes/", "/lab/", "/misc/"]);
  assert.equal(home.match(/class="art"/g).length, 4);
  assert.doesNotMatch(home, /class="bot"/);
});
test("the homepage links to all four sections", () => {
  for (const name of ["about","notes","lab","misc"]) {
    assert.ok(html("index.html").includes('href="/'+name+'/"'));
    assert.ok(html(name+"/index.html").includes('href="/'+name+'/" aria-current="page"'));
  }
});
test("animation assets are only loaded on the homepage", () => {
  const home = html("index.html");
  assert.match(home, /href="\/assets\/home\.css\?v=/);
  assert.match(home, /src="\/assets\/home\.js\?v=/);
  for (const file of ["about/index.html","notes/index.html","lab/index.html","misc/index.html","404.html"]) {
    const page = html(file);
    assert.doesNotMatch(page, /\/assets\/home\.(js|css)/);
    assert.match(page, /href="\/assets\/content\.css\?v=/);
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
