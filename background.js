const STORAGE_KEY = "enabled";
const CSS_FILE = "block.css";

const SKIP_URL_PREFIXES = [
  "chrome://",
  "chrome-extension://",
  "edge://",
  "about:",
  "devtools://",
  "view-source:",
  "chrome.google.com/webstore",
  "chromewebstore.google.com",
];

const isInjectableUrl = (url) => {
  if (!url) return false;
  return !SKIP_URL_PREFIXES.some((p) => url.startsWith(p) || url.includes(p));
};

const updateBadge = (enabled) => {
  chrome.action.setBadgeBackgroundColor({ color: enabled ? "#d93025" : "#5f6368" });
  chrome.action.setBadgeText({ text: enabled ? "ON" : "" });
  chrome.action.setTitle({
    title: enabled
      ? "Browser Back Blocker: ON（戻る操作はブロック中）"
      : "Browser Back Blocker: OFF",
  });
};

const insertCssAll = async () => {
  const tabs = await chrome.tabs.query({});
  await Promise.all(
    tabs
      .filter((t) => isInjectableUrl(t.url))
      .map((t) =>
        chrome.scripting
          .insertCSS({ target: { tabId: t.id, allFrames: true }, files: [CSS_FILE] })
          .catch(() => {})
      )
  );
};

const removeCssAll = async () => {
  const tabs = await chrome.tabs.query({});
  await Promise.all(
    tabs
      .filter((t) => isInjectableUrl(t.url))
      .map((t) =>
        chrome.scripting
          .removeCSS({ target: { tabId: t.id, allFrames: true }, files: [CSS_FILE] })
          .catch(() => {})
      )
  );
};

const applyEnabled = async (enabled) => {
  updateBadge(enabled);
  if (enabled) await insertCssAll();
  else await removeCssAll();
};

const getEnabled = () =>
  new Promise((resolve) =>
    chrome.storage.local.get({ [STORAGE_KEY]: false }, (data) => resolve(!!data[STORAGE_KEY]))
  );

chrome.runtime.onInstalled.addListener(async () => {
  const enabled = await getEnabled();
  await applyEnabled(enabled);
});

chrome.runtime.onStartup.addListener(async () => {
  const enabled = await getEnabled();
  updateBadge(enabled);
  if (enabled) await insertCssAll();
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local" || !(STORAGE_KEY in changes)) return;
  applyEnabled(!!changes[STORAGE_KEY].newValue);
});

chrome.tabs.onUpdated.addListener(async (tabId, info, tab) => {
  if (info.status !== "loading") return;
  if (!isInjectableUrl(tab.url)) return;
  const enabled = await getEnabled();
  if (!enabled) return;
  chrome.scripting
    .insertCSS({ target: { tabId, allFrames: true }, files: [CSS_FILE] })
    .catch(() => {});
});
