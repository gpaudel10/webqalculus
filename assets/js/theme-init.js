(() => {
  try {
    const savedTheme = localStorage.getItem("qalculus-theme");

    if (savedTheme === "dark") {
      document.documentElement.dataset.theme = "dark";
    }
  } catch {
    // The light theme remains the default when storage is unavailable.
  }
})();
