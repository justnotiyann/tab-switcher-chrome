let root;
let input;
let list;
let tabs = [];
let filtered = [];
let selected = 0;
let shortcut = "Ctrl+Shift+K";

function isShortcut(event) {
  const parts = shortcut.split("+");
  const key = parts.at(-1).toLowerCase();
  return event.key.toLowerCase() === key
    && event.ctrlKey === parts.includes("Ctrl")
    && event.altKey === parts.includes("Alt")
    && event.shiftKey === parts.includes("Shift");
}

function norm(value) {
  return value.toLowerCase().trim();
}

function closeSwitcher() {
  root?.remove();
  root = null;
}

function switchTo(tab) {
  chrome.runtime.sendMessage({ type: "SWITCH_TAB", tabId: tab.id, windowId: tab.windowId });
  closeSwitcher();
}

function render() {
  const query = norm(input.value);
  filtered = tabs.filter((tab) => norm(`${tab.title || ""} ${tab.url || ""}`).includes(query));
  selected = Math.min(selected, Math.max(filtered.length - 1, 0));

  list.replaceChildren(...filtered.map((tab, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = tab.title || tab.url || "Tanpa judul";
    button.style.cssText = `
      width:100%;min-height:40px;padding:8px 10px;border:0;border-radius:8px;
      background:${index === selected ? "#fff2c8" : "transparent"};color:#211c16;
      text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer;
    `;
    button.addEventListener("click", () => switchTo(tab));
    return button;
  }));
}

function openSwitcher() {
  if (root) {
    input.focus();
    return;
  }

  root = document.createElement("div");
  root.style.cssText = `
    position:fixed;inset:0;z-index:2147483647;display:grid;place-items:start center;
    padding-top:12vh;background:rgba(20,16,12,.28);font:14px system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  `;

  const box = document.createElement("div");
  box.style.cssText = "width:min(560px,calc(100vw - 24px));max-height:70vh;overflow:auto;border:1px solid #d6c6ad;border-radius:14px;background:#f7f2e8;padding:10px;box-shadow:0 20px 70px rgba(0,0,0,.25);";

  input = document.createElement("input");
  input.type = "search";
  input.placeholder = "Cari tab…";
  input.autocomplete = "off";
  input.spellcheck = false;
  input.style.cssText = "width:100%;min-height:44px;margin-bottom:8px;padding:10px 12px;border:1px solid #d6c6ad;border-radius:10px;background:#fffaf1;color:#211c16;font:inherit;outline:none;";

  list = document.createElement("div");
  list.style.cssText = "display:grid;gap:4px;";

  input.addEventListener("input", () => {
    selected = 0;
    render();
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeSwitcher();
    if (event.key === "ArrowDown") {
      event.preventDefault();
      selected = Math.min(selected + 1, filtered.length - 1);
      render();
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      selected = Math.max(selected - 1, 0);
      render();
    }
    if (event.key === "Enter" && filtered[selected]) switchTo(filtered[selected]);
  });

  root.addEventListener("click", (event) => {
    if (event.target === root) closeSwitcher();
  });

  box.append(input, list);
  root.append(box);
  document.documentElement.append(root);

  chrome.runtime.sendMessage({ type: "LIST_TABS" }, (result) => {
    tabs = (result || []).sort((a, b) => a.index - b.index);
    render();
    input.focus();
  });
}

document.addEventListener("keydown", (event) => {
  if (isShortcut(event)) {
    event.preventDefault();
    event.stopPropagation();
    openSwitcher();
  }
}, true);

chrome.storage.sync.get({ shortcut }, (items) => {
  shortcut = items.shortcut;
});

chrome.storage.onChanged.addListener((changes) => {
  if (changes.shortcut) shortcut = changes.shortcut.newValue;
});
