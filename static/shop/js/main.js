import {
  products as P,
  $,
  all,
  fa,
  url,
  pic,
  read,
  save,
  state,
  persist,
  notify,
  money,
  digits,
} from "./store.js";
import { renderCart, saved, add, adjust } from "./cart.js";
import "./forms.js";
const mode = document.body.dataset.page;
if (mode === "listing") await import("./listing.js");
renderCart();
saved();
const dialog = $("dialog"),
  body = $(".dialog-body"),
  mega = $(".mega"),
  toggle = $("[data-act=mega]"),
  search = $(".search input"),
  suggest = $(".suggest");
const motion = matchMedia("(prefers-reduced-motion: reduce)").matches;
function menu(open) {
  mega.hidden = !open;
  toggle.setAttribute("aria-expanded", String(open));
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!mega.hidden) toggle.focus();
    menu(false);
    suggest.hidden = true;
  }
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest(".mega,[data-act=mega]")) menu(false);
  if (!e.target.closest(".search")) suggest.hidden = true;
});
let debounce;
function suggestions() {
  const q = search.value.trim();
  suggest.replaceChildren();
  function item(t, path, p) {
    const a = document.createElement("a");
    a.textContent = t;
    a.href = url(path);
    if (p) {
      const img = new Image();
      img.src = pic(p);
      img.alt = "";
      a.prepend(img);
    }
    suggest.append(a);
  }
  if (!q)
    for (const term of read("searches", [], sessionStorage))
      item("جستجوی اخیر · " + term, "search-results.html?q=" + encodeURIComponent(term));
  const matches = (s) => digits(s.toLowerCase()).includes(digits(q.toLowerCase()));
  for (const cat of [...new Set(P.map((p) => p.cat))].filter(matches).slice(0, 3))
    item("دسته · " + cat, "category.html?cat=" + encodeURIComponent(cat));
  for (const p of P.filter((p) => matches([p.name, p.brand, p.cat, p.spec].join(" "))).slice(0, 4))
    item(p.name, p.url, p);
  if (!suggest.children.length) suggest.textContent = "محصولی یافت نشد";
  suggest.hidden = document.activeElement !== search;
}
search.onfocus = suggestions;
search.oninput = () => {
  clearTimeout(debounce);
  debounce = setTimeout(suggestions, 160);
};
search.form.onsubmit = () => {
  const q = search.value.trim();
  if (q) save("searches", [...new Set([q, ...read("searches", [], sessionStorage)])].slice(0, 4), sessionStorage);
};
if (mode === "result") {
  const fail = new URLSearchParams(location.search).get("status") === "failed";
  $("[data-success]").hidden = fail;
  $("[data-fail]").hidden = !fail;
}
if (mode === "home") {
  new Swiper(".hero", {
    speed: motion ? 0 : 450,
    rewind: true,
    navigation: { nextEl: "[data-act=hero-next]", prevEl: "[data-act=hero-prev]" },
    pagination: { el: ".dots", clickable: true },
    a11y: {
      prevSlideMessage: "قبلی",
      nextSlideMessage: "بعدی",
      paginationBulletMessage: "نمایش اسلاید {{index}}",
      slideLabelMessage: "{{index}} از {{slidesLength}}",
    },
  });
  const timer = $("[data-until]"),
    expires = Date.parse(timer.dataset.until);
  function tick() {
    const n = Math.floor((expires - Date.now()) / 1000);
    if (n <= 0) {
      timer.textContent = "پایان جشنواره";
      return;
    }
    timer.innerHTML = [Math.floor(n / 86400), Math.floor(n / 3600) % 24, Math.floor(n / 60) % 60, n % 60]
      .map(
        (x) =>
          "<span>" +
          digits(x.toString())
            .padStart(2, "0")
            .replace(/\d/g, (d) => fa(d)) +
          "</span>",
      )
      .join(" : ");
    timer.setAttribute("aria-label", "روز، ساعت، دقیقه و ثانیه تا پایان جشنواره");
  }
  tick();
  const id = setInterval(tick, 1000);
  addEventListener("pagehide", () => clearInterval(id), { once: true });
}
if (mode === "product") {
  const id = +$(".detail").dataset.productId,
    history = read("recent")
      .filter((i) => i !== id)
      .slice(0, 5);
  save("recent", [id, ...history]);
  const rail = $(".recent .rail");
  rail.replaceChildren(...history.map((i) => $('[data-product-id="' + i + '"]', rail)).filter(Boolean));
  $(".recent").hidden = !rail.children.length;
  const gallery = $(".gallery"),
    thumbs = all("[data-act=thumb]");
  thumbs[0].classList.add("selected");
  let start;
  gallery.ontouchstart = (e) => (start = e.touches[0].clientX);
  gallery.ontouchend = (e) => {
    if (Math.abs(e.changedTouches[0].clientX - start) > 45)
      thumbs.find((b) => !b.classList.contains("selected")).click();
  };
}
const compact = () => document.body.classList.toggle("compact", scrollY > 100);
addEventListener("scroll", compact, { passive: true });
addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-act]"),
    a = b?.dataset.act;
  if (!e.target.closest(".search")) suggest.hidden = true;
  if (!e.target.closest(".mega") && a !== "mega") menu(false);
  if (e.target === dialog) dialog.close();
  if (!b) return;
  const box = b.closest("[data-product-id]"),
    p = P[box?.dataset.productId];
  switch (a) {
    case "mega":
      menu(mega.hidden);
      break;
    case "dismiss":
      $(".announce").remove();
      break;
    case "close":
      bootstrap.Offcanvas.getOrCreateInstance(b.closest(".offcanvas")).hide();
      break;
    case "dialog":
      dialog.close();
      break;
    case "grid":
    case "list":
      $(".results").classList.toggle("list", a === "list");
      break;
    case "prev":
    case "next": {
      const rail = $(".rail", b.closest(".shelf"));
      rail.scrollBy({ left: (a === "next" ? -1 : 1) * rail.clientWidth, behavior: motion ? "instant" : "smooth" });
      break;
    }
    case "visibility": {
      const input = $("input", b.parentElement);
      input.type = input.type === "password" ? "text" : "password";
      $("i", b).classList.toggle("bi-eye-slash");
      break;
    }
    case "quick":
      body.innerHTML = `<article data-product-id="${p.id}"><img width="260" src="${pic(p)}" alt="${p.name}"><h2>${p.name}</h2><p>${p.spec} · ${money(p.price)}</p><a class="primary" href="${url(p.url)}">انتخاب و خرید</a></article>`;
      dialog.showModal();
      break;
    case "thumb": {
      all("[data-act=thumb]").forEach((x) => x.classList.toggle("selected", x === b));
      $("[data-act=zoom] img").src = $("img", b).src;
      break;
    }
    case "zoom":
      body.replaceChildren($("img", b).cloneNode());
      dialog.showModal();
      break;
    case "share":
      try {
        await navigator.clipboard.writeText(location.href);
        notify("پیوند کپی شد");
      } catch {
        body.textContent = location.href;
        dialog.showModal();
      }
      break;
    case "plus":
    case "minus": {
      const o = $("output", box);
      o.dataset.n = Math.max(1, Math.min(p.stock, Number(o.dataset.n || 1) + (a === "plus" ? 1 : -1)));
      o.value = fa(o.dataset.n);
      break;
    }
    case "add":
      add(p, box);
      break;
    case "increase":
    case "decrease":
    case "remove":
      adjust(a, +b.closest("[data-line]").dataset.line);
      break;
    case "wish":
    case "compare": {
      const set = new Set(state[a]),
        on = !set.has(p.id);
      if (on) set.add(p.id);
      else set.delete(p.id);
      state[a] = [...set];
      persist();
      saved();
      notify(
        on ? "کالا اضافه شد" : "کالا حذف شد",
        a === "wish" ? "wishlist.html" : "compare.html",
        a === "wish" ? "علاقه‌مندی‌ها" : "مقایسه",
      );
      break;
    }
  }
});
