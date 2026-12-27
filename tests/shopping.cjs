const { chromium } = require("playwright"),
  assert = require("node:assert");
(async () => {
  let b = await chromium.launch({ executablePath: process.env.CHROME }),
    p = await b.newPage({ viewport: { width: 1440, height: 900 } }),
    errors = [];
  p.setDefaultTimeout(3500);
  p.on("pageerror", (e) => errors.push(e.message)).on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const go = (f) => p.goto("http://127.0.0.1:8040/" + f),
    click = (s) => p.locator(s).first().click(),
    act = (a) => click("[data-act=" + a + "]"),
    count = async (s, n) => assert.equal(await p.locator(s).count(), n),
    fill = (n, v) =>
      p
        .locator("main [name=" + n + "]")
        .first()
        .fill(v),
    shot = async (name) => {
      for (let width of [1440, 390, 320]) {
        await p.setViewportSize({ width, height: 900 });
        await p.waitForTimeout(100);
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        if (width !== 320)
          await p.screenshot({
            path: "docs/screenshots/" + name + width + ".jpg",
            quality: 90,
          });
      }
      await p.setViewportSize({ width: 1440, height: 900 });
    };
  await go("index.html");
  await act("mega");
  await count(".mega:visible", 1);
  await p.keyboard.press("Escape");
  await act("hero-next");
  await p.waitForTimeout(520);
  await count('.swiper-slide-active img[src*="run"]', 1);
  await act("next");
  await p.waitForTimeout(400);
  assert(
    await p
      .locator(".rail")
      .first()
      .evaluate((e) => e.scrollLeft < 0),
  );
  await act("quick");
  await count("dialog[open]", 1);
  await act("dialog");
  await p.fill(".search input", "سونی");
  await p.waitForSelector(".suggest a");
  await p.press(".search input", "Enter");
  await p.waitForURL(/search-results/);
  await count(".results article", 2);
  await p.selectOption("[name=sort]", "low");
  await p.waitForURL(/sort=low/);
  await count(".results article", 2);
  await click("[name=available]");
  await click("#filters button.primary");
  await p.waitForURL(/available=1/);
  await count(".results article", 1);
  await act("wish");
  await act("compare");
  await go("wishlist.html");
  await count(".wishlist article:visible", 1);
  await click(".wishlist article:visible [data-act=wish]");
  await count(".wishlist .empty", 1);
  await go("products/1.html");
  await act("compare");
  await go("compare.html");
  await count(".comparison img", 2);
  await act("compare");
  await count(".comparison img", 1);
  console.log("catalog ok");
  await go("product-detail.html");
  await click(".gallery div button:last-child");
  await count("[data-act=zoom] img[src*=alt]", 1);
  await act("zoom");
  await act("dialog");
  await click("fieldset label:last-child span");
  await act("plus");
  await click(".buy [data-act=add]");
  await p.waitForSelector("#bag.show");
  await count("#bag .cart-line", 1);
  await click("#bag [data-act=close]");
  await p.waitForTimeout(400);
  await click("fieldset label:first-of-type span");
  await click(".buy [data-act=add]");
  await go("cart.html");
  await count("main .cart-line", 2);
  await click("main [data-act=increase]");
  await click("main [data-act=decrease]");
  await click("main [data-act=remove]");
  await p.reload();
  await count("main .cart-line", 1);
  await fill("coupon", "BAZ10");
  await click("main form button");
  await p.waitForTimeout(3700);
  await shot("cart");
  await go("checkout.html");
  await shot("checkout");
  await click("[data-form=checkout] button[type=submit]");
  await count("main [aria-invalid=true]", 1);
  for (let fail of [true, false]) {
    await fill("fullname", "تست خرید");
    await fill("mobile", "۰۹۱۲۱۲۳۴۵۶۷");
    await fill("email", "test@example.org");
    await click("[name=confirm]");
    if (fail) await click("[name=fail]");
    await click("[data-form=checkout] button[type=submit]");
    await p.waitForURL(/payment-result/);
    await count(fail ? "[data-fail]:visible" : "[data-success]:visible", 1);
    if (fail) await go("checkout.html");
  }
  await go("cart.html");
  await count("main .empty", 1);
  console.log("checkout ok");
  await go("register.html");
  await click("main button[type=submit]");
  await count("main .error", 1);
  await act("visibility");
  await count("main [name=newpassword][type=text]", 1);
  await go("account/addresses.html");
  await act("edit");
  await fill("city", "شیراز");
  await click("main button[type=submit]");
  assert((await p.textContent("[data-addresses]")).includes("شیراز"));
  await p.setViewportSize({ width: 360, height: 800 });
  await click('[data-bs-target="#menu"]');
  await p.waitForSelector("#menu.show");
  await click("#menu details summary");
  await click("#menu details a");
  await p.waitForURL(/category.html/);
  await click('button[data-bs-toggle][data-bs-target="#filters"]');
  await p.waitForSelector("#filters.show");
  await click("#filters [data-bs-dismiss]");
  await p.waitForTimeout(500);
  await click(".user");
  await count(".dropdown-menu.show", 1);
  console.log("mobile, forms ok", errors);
  assert.equal(errors.length, 0);
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
