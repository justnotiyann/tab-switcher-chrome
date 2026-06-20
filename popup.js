const input = document.querySelector("#search");
const list = document.querySelector("#tabs");
const empty = document.querySelector("#empty");
const settings = document.querySelector("#settings");

let tabs = [];
let filtered = [];
let selected = 0;

function normalize(value) {
  return value.toLowerCase().trim();
}

function matches(tab, query) {
  return normalize(`${tab.title || ""} ${tab.url || ""}`).includes(query);
}

function switchTo(tab) {
  chrome.tabs.update(tab.id, { active: true });
  chrome.windows.update(tab.windowId, { focused: true });
  window.close();
}

function render() {
  const query = normalize(input.value);
  filtered = tabs.filter((tab) => matches(tab, query));
  selected = Math.min(selected, Math.max(filtered.length - 1, 0));

  list.replaceChildren(...filtered.map((tab, index) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    const icon = document.createElement("img");
    const text = document.createElement("span");
    const title = document.createElement("span");
    const url = document.createElement("span");

    button.type = "button";
    button.className = "tab-button";
    button.setAttribute("aria-selected", String(index === selected));
    button.addEventListener("click", () => switchTo(tab));

    icon.className = "favicon";
    icon.alt = "";
    icon.src = tab.favIconUrl || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' rx='4' fill='%23d6c6ad'/%3E%3C/svg%3E";

    title.className = "title";
    title.textContent = tab.title || "Tanpa judul";

    url.className = "url";
    url.textContent = tab.url || "";

    text.append(title, url);
    button.append(icon, text);
    item.append(button);
    return item;
  }));

  empty.hidden = filtered.length > 0;
}

input.addEventListener("input", () => {
  selected = 0;
  render();
});

input.addEventListener("keydown", (event) => {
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

  if (event.key === "Enter" && filtered[selected]) {
    switchTo(filtered[selected]);
  }
});

settings.addEventListener("click", () => chrome.runtime.openOptionsPage());

chrome.tabs.query({ currentWindow: true }, (result) => {
  tabs = result.sort((a, b) => a.index - b.index);
  render();
  input.focus();
});
