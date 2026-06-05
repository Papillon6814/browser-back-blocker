const STORAGE_KEY = "enabled";
const toggle = document.getElementById("toggle");
const statusEl = document.getElementById("status");

const render = (enabled) => {
  toggle.checked = enabled;
  statusEl.textContent = enabled ? "ON" : "OFF";
  statusEl.classList.toggle("on", enabled);
};

chrome.storage.local.get({ [STORAGE_KEY]: false }, (data) => {
  render(!!data[STORAGE_KEY]);
});

toggle.addEventListener("change", () => {
  const enabled = toggle.checked;
  render(enabled);
  chrome.storage.local.set({ [STORAGE_KEY]: enabled });
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local" || !(STORAGE_KEY in changes)) return;
  render(!!changes[STORAGE_KEY].newValue);
});
