chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "LIST_TABS") {
    chrome.tabs.query({ currentWindow: true }, (tabs) => sendResponse(tabs));
    return true;
  }

  if (message.type === "SWITCH_TAB") {
    chrome.tabs.update(message.tabId, { active: true });
    chrome.windows.update(message.windowId, { focused: true });
  }
});
