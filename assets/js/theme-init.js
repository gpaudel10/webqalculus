(() => {
  const root = document.documentElement;
  const read = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null; // Storage is unavailable, so the defaults below apply.
    }
  };

  root.classList.add("js");

  if (read("qalculus-theme") === "dark") {
    root.dataset.theme = "dark";
  }

  // Follow the visitor's device setting until they choose for themselves.
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.dataset.motion = read("qalculus-motion") || (still ? "off" : "on");
})();
