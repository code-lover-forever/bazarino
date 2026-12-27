import { products as P, $, all, fa, digits, empty } from "./store.js";
const match = (p, q) =>
  digits([p.name, p.brand, p.cat, p.spec, p.sub].join(" ").toLowerCase()).includes(digits(q.trim().toLowerCase()));
const form = $(".listing"),
  params = new URLSearchParams(location.search);
const get = (k) => params.get(k) || "";
for (const el of form.elements) {
  if (!el.name) continue;
  if (el.type === "checkbox") el.checked = get(el.name) === "1";
  else el.value = get(el.name);
}
const sort = form.elements.sort;
sort.onchange = () => form.requestSubmit();
form.onformdata = (e) => {
  for (const [k, v] of [...e.formData]) if (!v) e.formData.delete(k);
};
const title = get("q")
  ? "نتایج جستجو برای «" + get("q") + "»"
  : get("cat") ||
    get("brand") ||
    (get("off") ? "پیشنهادهای ویژه" : sort.value ? sort.selectedOptions[0].textContent : "");
if (title) $("h1").textContent = title;
const valid = P.filter(
  (p) =>
    match(p, get("q")) &&
    ["cat", "sub", "brand", "spec"].every((k) => !get(k) || p[k] === get(k)) &&
    (!get("color") || p.colors.includes(get("color"))) &&
    (!get("size") || p.sizes.includes(get("size"))) &&
    (!get("available") || p.stock) &&
    (!get("off") || p.off) &&
    p.price >= Number(digits(get("min"))) &&
    p.price <= Number(digits(get("max")) || Infinity) &&
    p.rate >= Number(digits(get("rate"))),
);
const order = {
  sales: (p) => -p.sales,
  new: (p) => -p.id,
  low: (p) => p.price,
  high: (p) => -p.price,
  rate: (p) => -p.rate,
};
const fn = order[sort.value] || (() => 0);
valid.sort((a, b) => fn(a) - fn(b));
const grid = $(".results"),
  nodes = all("article", grid),
  count = Math.ceil(valid.length / 9),
  page = Math.max(1, Math.min(count, parseInt(get("page")) || 1));
grid.replaceChildren(
  ...valid.slice((page - 1) * 9, page * 9).map((p) => nodes.find((n) => +n.dataset.productId === p.id)),
);
if (!valid.length) grid.innerHTML = empty("کالایی با این مشخصات پیدا نشد");
$("[data-total]").textContent = fa(valid.length) + " کالا";
$(".pager").replaceChildren();
function anchor(el, t, q, current = false) {
  const a = document.createElement("a");
  a.href = "?" + q;
  a.textContent = t;
  if (current) a.setAttribute("aria-current", "page");
  el.append(a);
}
for (let i = 1; i <= count; i++) {
  const q = new URLSearchParams(params);
  q.set("page", i);
  anchor($(".pager"), fa(i), q, i === page);
}
for (const [k, v] of params) {
  if (!v || ["page", "sort"].includes(k)) continue;
  const q = new URLSearchParams(params);
  q.delete(k);
  q.delete("page");
  const label = { off: "تخفیف‌دار", available: "موجود", min: "از " + v, max: "تا " + v }[k] || v;
  anchor($(".chips"), label + " ×", q);
}
