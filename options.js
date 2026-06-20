const DEFAULT_SHORTCUT = "Ctrl+Shift+K";
const select = document.querySelector("#shortcut");
const status = document.querySelector("#status");

chrome.storage.sync.get({ shortcut: DEFAULT_SHORTCUT }, ({ shortcut }) => {
  select.value = shortcut;
});

document.querySelector("#save").addEventListener("click", () => {
  chrome.storage.sync.set({ shortcut: select.value }, () => {
    status.textContent = "Tersimpan. Reload tab yang sudah terbuka jika shortcut belum berubah.";
  });
});

document.querySelector("#browser-shortcuts").addEventListener("click", () => {
  chrome.tabs.create({ url: "chrome://extensions/shortcuts" });
});
