import { $, all, read, save, esc, digits, state, persist, url, notify, button } from "./store.js";
import { renderCart } from "./cart.js";
const addresses = read(
  "addresses",
  [{ province: "تهران", city: "تهران", postal: "1234567890", street: "خیابان بهار، پلاک ۱۲" }],
  sessionStorage,
);
const profile = read(
  "profile",
  { first: "سارا", last: "احمدی", mobile: "09120000000", email: "sara@example.com", birth: "۱۳۷۵/۰۵/۰۲" },
  sessionStorage,
);
let editing = -1;
function fill(form, data) {
  for (const [k, v] of Object.entries(data)) if (form.elements.namedItem(k)) form.elements.namedItem(k).value = v;
}
function showAddresses() {
  const el = $("[data-addresses]");
  if (el)
    el.innerHTML = addresses
      .map(
        (a, i) =>
          `<article class="panel" data-index="${i}">${!i ? "نشانی پیش‌فرض · " : ""}${esc(a.city)}، ${esc(a.street)} ${button("edit", "pencil", "ویرایش")}${button("delete", "trash", "حذف")}${i ? '<button type="button" data-act="default">انتخاب پیش‌فرض</button>' : ""}</article>`,
      )
      .join("");
}
showAddresses();
const delivery = $("[name=delivery]");
if (delivery) {
  addresses.forEach((a, i) => delivery.add(new Option(a.city + "، " + a.street, String(i))));
  delivery.onchange = () =>
    fill(delivery.form, addresses[delivery.value] || { city: "", province: "", street: "", postal: "" });
  if (addresses.length) {
    delivery.value = "0";
    delivery.onchange();
  }
  $("[name=shipping]").onchange = renderCart;
}
if ($("[data-form=profile]")) fill($("[data-form=profile]"), profile);
document.addEventListener("click", (e) => {
  const item = e.target.closest("[data-index]"),
    act = e.target.closest("[data-act]")?.dataset.act;
  if (!item || !act) return;
  const i = +item.dataset.index,
    form = $("[data-form=address]");
  if (act === "edit") {
    editing = i;
    fill(form, addresses[i]);
    form.elements.province.focus();
    return;
  }
  if (act === "delete") addresses.splice(i, 1);
  if (act === "default") addresses.unshift(...addresses.splice(i, 1));
  editing = -1;
  form.reset();
  save("addresses", addresses, sessionStorage);
  showAddresses();
});
document.addEventListener("submit", (e) => {
  const f = e.target,
    k = f.dataset.form;
  if (!k) return;
  e.preventDefault();
  const status = $("[role=status]", f);
  const error = (input, t) => {
    status.textContent = t;
    status.className = "error";
    input.setAttribute("aria-invalid", "true");
    input.focus();
  };
  status.className = "";
  for (const input of all("input,textarea,select", f)) {
    input.removeAttribute("aria-invalid");
    if (input.inputMode === "numeric") input.value = digits(input.value);
    if (input.required && (!input.value.trim() || !input.validity.valid)) {
      const msg = {
        mobile: "شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود",
        postal: "کد پستی باید ۱۰ رقم باشد",
        email: "ایمیل معتبر وارد کنید",
        confirm: "سفارش را تأیید کنید",
      };
      return error(
        input,
        msg[input.name] || (input.type === "password" ? "رمز باید حداقل ۸ نویسه باشد" : "این بخش را کامل کنید"),
      );
    }
  }
  const data = Object.fromEntries(new FormData(f));
  if (data.repeat && data.repeat !== data.newpassword) return error(f.elements.repeat, "رمزها یکسان نیستند");
  if (k === "coupon") {
    if (!state.coupon && data.coupon.trim().toUpperCase() !== "BAZ10")
      return error(f.elements.coupon, "کد تخفیف معتبر نیست");
    state.coupon = !state.coupon;
    persist();
    renderCart();
    notify(state.coupon ? "۱۰٪ تخفیف اعمال شد" : "کد حذف شد");
    return;
  }
  if (k === "checkout") {
    if (!state.cart.length) return;
    const submit = $("button[type=submit]", f);
    submit.disabled = true;
    submit.textContent = "در حال ثبت…";
    if (!data.fail) {
      state.cart = [];
      state.coupon = false;
      persist();
    }
    setTimeout(
      () => location.assign(url("payment-result.html?status=" + (data.fail ? "failed" : "success"))),
      350,
    );
    return;
  }
  if (k === "address") {
    if (editing >= 0) addresses[editing] = data;
    else addresses.push(data);
    editing = -1;
    save("addresses", addresses, sessionStorage);
    f.reset();
    showAddresses();
  }
  if (k === "profile") save("profile", data, sessionStorage);
  if (k === "demo") f.reset();
  status.textContent =
    k === "demo" ? "فرم معتبر است. در نسخه نمایشی اطلاعات ارسال نمی‌شود." : "در نشست آزمایشی ذخیره شد.";
});
