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

  // The figures move by default. The pause button in the header stops them, and
  // that choice is kept for the next visit.
  root.dataset.motion = read("qalculus-motion") === "off" ? "off" : "on";
})();
