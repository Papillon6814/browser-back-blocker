(() => {
  const STORAGE_KEY = "enabled";
  let installed = false;

  const onPopState = () => {
    history.pushState({ __bbb: true }, "", location.href);
  };

  const install = () => {
    if (installed) return;
    history.pushState({ __bbb: true }, "", location.href);
    window.addEventListener("popstate", onPopState);
    installed = true;
  };

  const uninstall = () => {
    if (!installed) return;
    window.removeEventListener("popstate", onPopState);
    installed = false;
  };

  const apply = (enabled) => {
    if (enabled) install();
    else uninstall();
  };

  chrome.storage.local.get({ [STORAGE_KEY]: false }, (data) => {
    apply(!!data[STORAGE_KEY]);
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !(STORAGE_KEY in changes)) return;
    apply(!!changes[STORAGE_KEY].newValue);
  });
})();
