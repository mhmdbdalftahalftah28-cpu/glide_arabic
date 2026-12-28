// Glide’s menu. It shows what the main process sends and reports one choice.
const menu = document.getElementById("menu");
menuBridge.items(({ platform, locale, state, kind, items }) => {
  setPlatform(platform);
  // The labels arrive translated, so only the direction is left to set.
  document.documentElement.lang = locale;
  document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  menu.replaceChildren(
    h(
      "header",
      null,
      h("img", { src: "../assets/icon.svg", alt: "" }),
      h(
        "div",
        null,
        h("b", null, "Glide"),
        h("small" + (kind ? "." + kind : ""), null, state),
      ),
    ),
    ...items.map((item) =>
      item.line
        ? h("hr")
        : h(
            "button" + (item.fix ? ".fix" : ""),
            { role: "menuitem", onclick: () => menuBridge.choose(item.id) },
            item.label,
            // A shortcut reads left to right, whatever the menu's direction.
            item.hint && h("span", { dir: "ltr" }, item.hint),
          ),
    ),
  );
  menuBridge.size(menu.offsetHeight);
});
document.onkeydown = (event) => {
  const list = [...menu.querySelectorAll("button")];
  const now = list.indexOf(document.activeElement);
  const { key } = event;
  let next;
  if (key === "Escape") return menuBridge.choose("");
  if (key === "ArrowDown") next = (now + 1) % list.length;
  else if (key === "ArrowUp") next = now <= 0 ? list.length - 1 : now - 1;
  else if (key === "Home") next = 0;
  else if (key === "End") next = list.length - 1;
  else if (key.length === 1 && key !== " ") {
    // Typing a letter goes to the next item that starts with it.
    const order = [...list.slice(now + 1), ...list.slice(0, now + 1)];
    const hit = order.find((b) =>
      b.textContent.toLowerCase().startsWith(key.toLowerCase()),
    );
    next = list.indexOf(hit);
  }
  if (next === undefined || next < 0) return;
  event.preventDefault();
  list[next].focus();
};
