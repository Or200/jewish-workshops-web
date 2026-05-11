const I18n = (() => {
  let _manifest = null;
  let _manifestPromise = null;
  let _translations = {};
  let _currentLang = "he";
  const _langCache = {};

  async function ensureBundle() {
    if (_manifest) return _manifest;
    if (!_manifestPromise) {
      _manifestPromise = fetch("locales/manifest.json").then(async (res) => {
        if (!res.ok) throw new Error("Could not load locales/manifest.json");
        return res.json();
      });
    }
    _manifest = await _manifestPromise;
    return _manifest;
  }

  function supportedLangs() {
    return _manifest?.supportedLangs?.length
      ? _manifest.supportedLangs
      : ["he", "en"];
  }

  function pickInitialLang() {
    const supported = supportedLangs();
    const fromUrl = new URLSearchParams(window.location.search).get("lang");
    if (fromUrl && supported.includes(fromUrl)) return fromUrl;
    const fromStorage = localStorage.getItem("lang");
    if (fromStorage && supported.includes(fromStorage)) return fromStorage;
    const def = _manifest?.defaultLang;
    if (def && supported.includes(def)) return def;
    return supported[0];
  }

  async function fetchLocaleFile(lang) {
    const code = encodeURIComponent(lang);
    const res = await fetch(`locales/${code}.json`);
    if (!res.ok) throw new Error(`Could not load locales/${code}.json`);
    return res.json();
  }

  async function load(lang) {
    await ensureBundle();
    const supported = supportedLangs();
    const chosen = supported.includes(lang) ? lang : pickInitialLang();

    if (!_langCache[chosen]) {
      _langCache[chosen] = await fetchLocaleFile(chosen);
    }

    const block = _langCache[chosen];
    _translations = block;
    _currentLang = chosen;
    document.documentElement.setAttribute("dir", block.dir || "rtl");
    document.documentElement.setAttribute("lang", chosen);
    localStorage.setItem("lang", chosen);
  }

  function t(key) {
    return (
      key
        .split(".")
        .reduce(
          (obj, k) => (obj?.[k] !== undefined ? obj[k] : null),
          _translations,
        ) ?? key
    );
  }

  function all() {
    return _translations;
  }

  function currentLang() {
    return _currentLang;
  }

  function defaultLang() {
    return localStorage.getItem("lang") || "he";
  }

  return {
    ensureBundle,
    pickInitialLang,
    supportedLangs,
    load,
    t,
    all,
    currentLang,
    defaultLang,
  };
})();
