import {
  state as s,
  products as P,
  $,
  all,
  fa,
  money,
  url,
  esc,
  pic,
  persist,
  button,
  notify,
  empty,
} from "./store.js";
const bag = $("#bag");
const totalFor = (id) => s.cart.reduce((sum, c) => sum + (c.id === id ? c.count : 0), 0);
export function add(p, box) {
  if (!p.stock) return;
  if (p.sizes.length && !$(".buy", box)) {
    location.href = url(p.url);
    return;
  }
  const color = $("[name=color]:checked", box)?.value || p.color,
    size = $("[name=size]:checked", box)?.value || "";
  const count = Number($("output", box)?.dataset.n || 1);
  if (totalFor(p.id) + count > p.stock) return notify("تعداد انتخابی بیشتر از موجودی است");
  const line = s.cart.find((c) => c.id === p.id && c.color === color && c.size === size);
  if (line) line.count += count;
  else s.cart.push({ id: p.id, count, color, size });
  persist();
  renderCart();
  $("dialog").close();
  bootstrap.Offcanvas.getOrCreateInstance(bag).show();
}
export function adjust(act, idx) {
  const c = s.cart[idx];
  if (act === "remove") s.cart.splice(idx, 1);
  if (act === "increase" && totalFor(c.id) < P[c.id].stock) c.count++;
  if (act === "decrease" && c.count > 1) c.count--;
  if (!s.cart.length) s.coupon = false;
  persist();
  renderCart();
}
function line(c, i) {
  const p = P[c.id];
  return `<div class="cart-line" data-line="${i}"><img width="74" height="74" src="${pic(p)}" alt="${p.name}"><div><a href="${url(p.url)}">${p.name}</a><small>${esc(c.color)} ${esc(c.size)} · ${money(p.price)} × ${fa(c.count)}</small><b>${money(c.count * p.price)}</b></div>${button("remove", "trash", "حذف")}<div class="qty">${button("increase", "plus", "افزایش")}${fa(c.count)}${button("decrease", "dash", "کاهش")}</div></div>`;
}
export function renderCart() {
  $("[data-count]").textContent = fa(s.cart.reduce((sum, c) => sum + c.count, 0));
  const total = (k) => s.cart.reduce((sum, c) => sum + P[c.id][k] * c.count, 0);
  const base = total("old"),
    net = total("price"),
    discount = s.coupon ? Math.round(net * 0.1) : 0;
  const ship = Number($("[name=shipping]")?.value) || (net - discount > 2000000 ? 0 : 45000);
  const row = (t, v) => `<div class="cost"><span>${t}</span><b>${money(v)}</b></div>`;
  all("[data-cart]").forEach((el) => {
    const checkout = el.closest("main") && document.body.dataset.page === "checkout";
    el.innerHTML = s.cart.length
      ? '<div class="lines">' +
        s.cart.map(line).join("") +
        '</div><div class="totals">' +
        `
 <form method="post" data-form="coupon" novalidate><!-- DJANGO: csrf_token --><label>کد تخفیف<input name="coupon" placeholder="BAZ10" dir="ltr" value="${s.coupon ? "BAZ10" : ""}"></label><button type="submit" class="primary">${s.coupon ? "حذف" : "اعمال"}</button><p role="status"></p></form>
 ${row("جمع کالاها", base)}${row("تخفیف کالاها", base - net)}${row("تخفیف کد", discount)}${row("هزینه ارسال", ship)}${row("مبلغ نهایی", net - discount + ship)}
 ${checkout ? "" : `<a class="cta" href="${url("checkout.html")}">تکمیل خرید</a>`}${el.closest("#bag") ? `<a href="${url("cart.html")}">مشاهده سبد خرید</a>` : ""}<a href="${url("shop.html")}">ادامه خرید</a></div>`
      : empty("سبد خرید شما خالی است");
  });
  const submit = $("[data-form=checkout] button[type=submit]");
  if (submit) submit.disabled = !s.cart.length;
}
export function saved() {
  all("[data-product-id]").forEach((el) => {
    const id = +el.dataset.productId;
    for (const k of ["wish", "compare"]) {
      const b = $("[data-act=" + k + "]", el);
      if (b) {
        b.classList.toggle("selected", s[k].includes(id));
        b.setAttribute("aria-pressed", String(s[k].includes(id)));
      }
    }
    if (el.closest(".wishlist")) el.hidden = !s.wish.includes(id);
  });
  const wishes = $(".wishlist");
  if (wishes && !s.wish.length) wishes.innerHTML = empty("هنوز کالایی ذخیره نکرده‌اید");
  if ($("[data-wishes]")) $("[data-wishes]").textContent = fa(s.wish.length);
  const box = $(".comparison");
  if (!box) return;
  const items = s.compare.map((id) => P[id]);
  const row = (t, values) =>
    `<tr class="${new Set(values).size > 1 ? "different" : ""}"><th scope="row">${t}</th>${values.map((v) => "<td>" + v + "</td>").join("")}</tr>`;
  box.innerHTML = items.length
    ? `<table><caption>تفاوت‌ها با پس‌زمینه سبز مشخص شده‌اند</caption><tbody><tr><th>کالا</th>${items.map((p) => `<td data-product-id="${p.id}">${button("compare", "trash", "حذف از مقایسه")}<a href="${url(p.url)}"><img src="${pic(p)}" alt="">${p.name}</a><button type="button" class="primary" data-act="add" ${p.stock ? "" : "disabled"}>افزودن به سبد</button></td>`).join("")}</tr>${[
        ["برند", "brand"],
        ["رنگ", "color"],
        ["مشخصات", "spec"],
        ["قیمت", "price"],
        ["موجودی", "stock"],
      ]
        .map(([t, k]) =>
          row(
            t,
            items.map((p) => (k === "price" ? money(p.price) : k === "stock" ? fa(p.stock) : p[k])),
          ),
        )
        .join("")}</tbody></table>`
    : empty("برای مقایسه، از روی کارت کالا دکمه دو پیکان را انتخاب کنید");
}
