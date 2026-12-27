export const root = new URL("../../../", import.meta.url);
export const url = (path) => new URL(path, root).href;
export const products = await fetch(url("static/shop/catalog.json")).then((r) => r.json());
export const $ = (s, el = document) => el.querySelector(s);
export const all = (s, el = document) => Array.from(el.querySelectorAll(s));
export const fa = (n) => Number(n).toLocaleString("fa-IR");
export const money = (n) => fa(n) + " تومان";
export const digits = (s) => s.replace(/[۰-۹٠-٩]/g, (d) => d.charCodeAt(0) % 16).replace("٫", ".");
export const esc = (s) =>
  String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
export const read = (k, f = [], storage = localStorage) => {
  try {
    return JSON.parse(storage.getItem("baz:" + k)) ?? f;
  } catch {
    return f;
  }
};
export const save = (k, v, storage = localStorage) => storage.setItem("baz:" + k, JSON.stringify(v));
export const state = {
  cart: read("cart"),
  wish: read("wish"),
  compare: read("compare"),
  coupon: read("coupon", false),
};
export function persist() {
  for (const [k, v] of Object.entries(state)) save(k, v);
}
export const pic = (p, alt = false) => url("static/shop/images/" + (alt ? "alt" : "") + p.id + ".webp");
export const button = (act, icon, label) =>
  `<button type="button" class="icon" data-act="${act}" aria-label="${label}"><i class="bi bi-${icon}" aria-hidden="true"></i></button>`;
let timer;
export function notify(t, path, label) {
  const el = $(".notice");
  el.textContent = t + " ";
  if (path) {
    const a = document.createElement("a");
    a.href = url(path);
    a.textContent = label;
    el.append(a);
  }
  clearTimeout(timer);
  timer = setTimeout(() => el.replaceChildren(), 3600);
}
export function empty(t) {
  return `<div class="empty"><p>${t}</p><a class="primary" href="${url("shop.html")}">مشاهده فروشگاه</a></div>`;
}
