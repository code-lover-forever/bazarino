const { chromium } = require("playwright"),
  fs = require("fs"),
  assert = require("node:assert");
(async () => {
  let b = await chromium.launch({ executablePath: process.env.CHROME }),
    p = await b.newPage(),
    base = "http://127.0.0.1:8040/",
    errors = new Set();
  p.on("pageerror", (e) => errors.add(e.message))
    .on("console", (m) => {
      if (m.type() === "error") errors.add(m.text());
    })
    .on("response", (r) => {
      if (r.status() >= 400) errors.add(r.url());
    });
  let files = fs
    .readdirSync(".", { recursive: true })
    .filter((x) => x.endsWith(".html") && !x.startsWith("components/") && !x.includes("node_modules/"));
  let widths = [
    320, 360, 375, 390, 414, 480, 576, 768, 992, 1024, 1200, 1366, 1440, 1920,
  ];
  for (let f of files) {
    await p.goto(base + f);
    await p.evaluate(() => document.fonts.ready);
    if (f === "index.html")
      console.log(
        "Home performance",
        await p.evaluate(() => ({
          load: performance.getEntriesByType("navigation")[0].loadEventEnd,
          paint: performance.getEntriesByType("paint").map((x) => x.startTime),
          bytes: performance
            .getEntriesByType("resource")
            .reduce((n, r) => n + r.decodedBodySize, 0),
        })),
      );
    let info = await p.evaluate(() => ({
      ids: [...document.querySelectorAll("[id]")].map((e) => e.id),
      links: [
        ...document.querySelectorAll(
          "a[href],img,script[src],link,form[action]",
        ),
      ]
        .map((e) => e.href || e.src || e.action)
        .filter((u) => u?.startsWith(location.origin))
        .map((u) => decodeURI(new URL(u).pathname).slice(1)),
      bad: document.querySelectorAll("button button,a button,button a,a a")
        .length,
    }));
    if (new Set(info.ids).size !== info.ids.length || info.bad)
      errors.add("markup " + f);
    for (let l of info.links)
      if (!fs.existsSync(l)) errors.add("missing " + l + " " + f);
    for (let width of widths) {
      await p.setViewportSize({ width, height: 900 });
      const size = await p.evaluate(() => document.documentElement.scrollWidth);
      if (size > width + 1)
        errors.add("overflow " + f + " " + width + " " + size);
      if (
        [390, 1440].includes(width) &&
        [
          "index.html",
          "shop.html",
          "product-detail.html",
          "register.html",
          "account/dashboard.html",
          "blog/index.html",
        ].includes(f)
      ) {
        await p.waitForTimeout(150);
        await p.screenshot({
          path:
            "docs/screenshots/" +
            f.replace("/", "-").split(".")[0] +
            width +
            ".jpg",
          quality: 90,
        });
      }
    }
  }
  console.log(files.length, widths.length, errors);
  assert.equal(errors.size, 0);
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
